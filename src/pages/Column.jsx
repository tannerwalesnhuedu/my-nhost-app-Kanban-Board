// src/pages/Column.jsx
import React from "react";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useMutation } from "@apollo/client";
import Card from "./Card";
import { CREATE_CARD } from "../graphql";
import { Button } from "../components/ui/button";

export default function Column({ column, boardId }) {
  // Make columns draggable (within and across boards)
  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: { type: "column", id: column.id, item: column, boardId },
  });

  // Accept cards dropped on empty column area
  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `column-drop-${column.id}`,
    data: { type: "column-drop", id: column.id, boardId },
  });

  const [createCard] = useMutation(CREATE_CARD);

  const handleAddCard = async (e) => {
    e.stopPropagation();
    const title = prompt("Card title?");
    if (!title) return;
    const nextOrder = column.cards?.length ?? 0;
    try {
      await createCard({
        variables: { column_id: column.id, title, order: nextOrder },
        refetchQueries: ["GetBoards"],
      });
    } catch (err) {
      console.error(err);
      alert("Failed to create card.");
    }
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    background: isOver ? "#fff7ed" : isDragging ? "#e5e7eb" : "#f3f4f6",
    border: isOver ? "2px dashed #f59e0b" : "2px solid #e5e7eb",
    borderRadius: 10,
    padding: "8px",
    width: 280,
    display: "flex",
    flexDirection: "column",
    maxHeight: "90vh",
    boxShadow: "0 4px 10px rgba(0,0,0,0.06)",
  };

  const cards = column.cards ?? [];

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
      <div style={{ display: "flex", alignItems: "center", marginBottom: 6 }}>
        <h4 style={{ margin: 0, color: "#0f172a", flex: 1 }}>{column.name}</h4>
        <Button
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={handleAddCard}
          style={{
            background: "#16a34a",
            color: "white",
            border: "none",
            borderRadius: 8,
            padding: "4px 8px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          + Card
        </Button>
      </div>

      <SortableContext
        items={cards.map((card) => card.id)}
        strategy={verticalListSortingStrategy}
      >
        <div style={{ display: "block" }}>
          {cards.length === 0 ? (
            <div
              style={{
                minHeight: 100,
                border: "2px dashed #f59e0b",
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontStyle: "italic",
                color: "#92400e",
                background: isOver ? "#fffbeb" : "#fafafa",
                marginBottom: 8,
              }}
            >
              Drop a card here
            </div>
          ) : (
            cards.map((card) => (
              <div key={card.id} style={{ marginBottom: 8 }}>
                <Card card={card} columnId={column.id} boardId={boardId} />
              </div>
            ))
          )}
        </div>
      </SortableContext>
    </div>
  );
}
