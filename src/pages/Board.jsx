// src/pages/Board.jsx
import React from "react";
import {
  SortableContext,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useMutation } from "@apollo/client";
import Column from "./Column";
import { CREATE_COLUMN } from "../graphql";
import { Button } from "../components/ui/button.jsx";

export default function Board({ board }) {
  // Make boards draggable between each other
  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: board.id,
    data: { type: "board", id: board.id, item: board },
  });

  // Accept columns dropped on empty board area
  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `board-drop-${board.id}`,
    data: { type: "board-drop", id: board.id },
  });

  const [createColumn] = useMutation(CREATE_COLUMN);

  const handleAddColumn = async (e) => {
    e.stopPropagation(); // prevent dnd from starting
    const name = prompt("Column name?");
    if (!name) return;
    const nextOrder = board.columns?.length ?? 0;
    try {
      await createColumn({
        variables: { name, board_id: board.id, order: nextOrder },
        refetchQueries: ["GetBoards"],
      });
    } catch (err) {
      console.error(err);
      alert("Failed to create column.");
    }
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    minWidth: "340px",
    background: isDragging ? "#e0ecff" : isOver ? "#e6fffb" : "#e8edff",
    border: isOver ? "2px dashed #08979c" : "2px solid #c7d2fe",
    borderRadius: 12,
    padding: "12px",
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
    maxHeight: "100vh",
    boxShadow: "0 6px 14px rgba(0,0,0,0.06)",
  };

  const columns = board.columns ?? [];

  return (
    <div
      ref={(el) => {
        setSortableRef(el);
        setDropRef(el);
      }}
      style={style}
      {...attributes}
      {...listeners}
    >
      <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
        <h3 style={{ margin: 0, color: "#1e293b", flex: 1 }}>{board.name}</h3>
        <Button
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={handleAddColumn}
          style={{
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: 8,
            padding: "6px 10px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          + Column
        </Button>
      </div>

      <SortableContext
        items={columns.map((c) => c.id)}
        strategy={horizontalListSortingStrategy}
      >
        <div style={{ display: "flex", gap: "12px", overflowX: "auto" }}>
          {columns.length === 0 ? (
            <div
              style={{
                minWidth: 260,
                minHeight: 120,
                border: "2px dashed #08979c",
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontStyle: "italic",
                color: "#0c4a6e",
                background: isOver ? "#cffafe" : "#f8fafc",
              }}
            >
              Drop a column here
            </div>
          ) : (
            columns.map((column) => (
              <Column key={column.id} column={column} boardId={board.id} />
            ))
          )}
        </div>
      </SortableContext>
    </div>
  );
}
