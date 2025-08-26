// src/pages/BoardsList.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useMutation } from "@apollo/client";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import Board from "./Board.jsx";
import {
  GET_BOARDS,
  UPDATE_BOARDS_ORDER_MANY,
  UPDATE_COLUMNS_ORDER_MANY,
  UPDATE_CARDS_ORDER_MANY,
  MOVE_COLUMN_TO_BOARD,
  MOVE_CARD_TO_COLUMN,
} from "../graphql";
import { useGetBoardsQuery } from "../generated-js/graphql.tsx";
import { Button } from "../components/ui/button";

export default function BoardsList() {
  const { data, loading, error } = useGetBoardsQuery();
  const [boards, setBoards] = useState([]);

  const [updateBoardsMany] = useMutation(UPDATE_BOARDS_ORDER_MANY);
  const [updateColumnsMany] = useMutation(UPDATE_COLUMNS_ORDER_MANY);
  const [updateCardsMany] = useMutation(UPDATE_CARDS_ORDER_MANY);
  const [moveColumnToBoard] = useMutation(MOVE_COLUMN_TO_BOARD);
  const [moveCardToColumn] = useMutation(MOVE_CARD_TO_COLUMN);

  // Require slight movement before drag so clicks on buttons work
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  useEffect(() => {
    if (!data?.boards) return;
    const normalized = data.boards.map((b) => ({
      ...b,
      columns: (b.columns ?? []).map((c) => ({
        ...c,
        cards: c.cards ?? [],
      })),
    }));
    setBoards(normalized);
  }, [data]);

  const boardIds = useMemo(() => boards.map((b) => b.id), [boards]);

  if (loading) return <p>Loading boards…</p>;
  if (error) return <p style={{ color: "crimson" }}>Error loading boards.</p>;

  /* ------------------------------- Utilities ------------------------------ */
  const reorderPayload = (ids) =>
    ids.map((id, idx) => ({
      where: { id: { _eq: id } },
      _set: { order: idx },
    }));

  /* --------------------------- Drag End Handler --------------------------- */
  const handleDragEnd = async ({ active, over }) => {
    if (!over) return;

    const A = active.data.current; // {type, id, boardId?, columnId?}
    const O = over.data.current;   // {type, id, boardId?, columnId?}
    if (!A || !O) return;

    /* ----------------------------- Boards ↔ Boards ----------------------------- */
    if (A.type === "board" && O.type === "board") {
      const oldIndex = boards.findIndex((b) => b.id === active.id);
      const newIndex = boards.findIndex((b) => b.id === over.id);
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;

      const next = arrayMove(boards, oldIndex, newIndex);
      setBoards(next);

      try {
        await updateBoardsMany({
          variables: { updates: reorderPayload(next.map((b) => b.id)) },
        });
      } catch (e) {
        console.error(e);
      }
      return;
    }

    /* ------------------------------ Columns moves ---------------------------- */
    if (A.type === "column") {
      const sourceBoardId = A.boardId;
      // target can be a column or the bare board area
      const targetBoardId =
        O.type === "column" || O.type === "column-drop"
          ? O.boardId
          : O.type === "board" || O.type === "board-drop"
          ? O.id
          : null;

      if (!sourceBoardId || !targetBoardId) return;

      const next = JSON.parse(JSON.stringify(boards));
      const srcBoard = next.find((b) => b.id === sourceBoardId);
      const dstBoard = next.find((b) => b.id === targetBoardId);
      if (!srcBoard || !dstBoard) return;

      const srcIdx = srcBoard.columns.findIndex((c) => c.id === active.id);
      if (srcIdx < 0) return;

      const [movingCol] = srcBoard.columns.splice(srcIdx, 1);

      if (O.type === "column") {
        const overIdx = dstBoard.columns.findIndex((c) => c.id === over.id);
        dstBoard.columns.splice(overIdx, 0, movingCol);
      } else {
        // dropped on empty board area
        dstBoard.columns.push(movingCol);
      }

      setBoards(next);

      try {
        // Update FK if cross-board
        if (sourceBoardId !== targetBoardId) {
          await moveColumnToBoard({
            variables: { id: movingCol.id, board_id: targetBoardId },
          });
        }
        // Reindex both boards' columns
        const updates = [
          ...reorderPayload(srcBoard.columns.map((c) => c.id)),
          ...reorderPayload(dstBoard.columns.map((c) => c.id)),
        ];
        await updateColumnsMany({ variables: { updates } });
      } catch (e) {
        console.error(e);
      }
      return;
    }

    /* -------------------------------- Card moves ----------------------------- */
    if (A.type === "card") {
      const sourceBoardId = A.boardId;
      const sourceColumnId = A.columnId;

      let targetColumnId = null;
      let targetBoardId = null;

      if (O.type === "card") {
        targetColumnId = O.columnId;
        targetBoardId = O.boardId;
      } else if (O.type === "column" || O.type === "column-drop") {
        targetColumnId = O.id;
        targetBoardId = O.boardId;
      } else {
        // dropping on bare board area isn't allowed for cards
        return;
      }

      if (!sourceColumnId || !targetColumnId) return;

      const next = JSON.parse(JSON.stringify(boards));
      const srcBoard = next.find((b) => b.id === sourceBoardId);
      const dstBoard = next.find((b) => b.id === targetBoardId);
      if (!srcBoard || !dstBoard) return;

      const srcCol = srcBoard.columns.find((c) => c.id === sourceColumnId);
      const dstCol = dstBoard.columns.find((c) => c.id === targetColumnId);
      if (!srcCol || !dstCol) return;

      const cardIdx = srcCol.cards.findIndex((c) => c.id === active.id);
      if (cardIdx < 0) return;

      const [movingCard] = srcCol.cards.splice(cardIdx, 1);

      if (O.type === "card") {
        const overIdx = dstCol.cards.findIndex((c) => c.id === over.id);
        dstCol.cards.splice(overIdx, 0, movingCard);
      } else {
        // dropped into empty column area
        dstCol.cards.push(movingCard);
      }

      setBoards(next);

      try {
        // Update FK if cross-column
        if (sourceColumnId !== targetColumnId) {
          await moveCardToColumn({
            variables: { id: movingCard.id, column_id: targetColumnId },
          });
        }
        // Reindex both columns' cards
        const updates = [
          ...reorderPayload(srcCol.cards.map((c) => c.id)),
          ...reorderPayload(dstCol.cards.map((c) => c.id)),
        ];
        await updateCardsMany({ variables: { updates } });
      } catch (e) {
        console.error(e);
      }
      return;
    }
  };

  return (
    <div
      style={{
        background: "lightblue",
        minHeight: "180vh",
        padding: "16px",
      }}
    >
      <h1 style={{ margin: "0 0 12px 8px", color: "black" }}>Kanban Board</h1>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={boardIds} strategy={horizontalListSortingStrategy}>
          <div
            style={{
              display: "flex",
              gap: "16px",
              overflowX: "auto",
              padding: "8px",
            }}
          >
            {boards.map((board) => (
              <Board key={board.id} board={board} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
