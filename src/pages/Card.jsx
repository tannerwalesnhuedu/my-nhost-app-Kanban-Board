// src/pages/Card.jsx
import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function Card({ card, columnId, boardId }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: "card",
      id: card.id,
      item: card,
      columnId,
      boardId,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    display: "block",
    width: "90%",
    padding: "8px 10px",
    background: "#ffffff",
    borderRadius: 8,
    border: "1px solid #e5e7eb",
    boxShadow: isDragging
      ? "0 6px 12px rgba(0,0,0,0.15)"
      : "0 1px 3px rgba(0,0,0,0.08)",
    cursor: "grab",
    userSelect: "none",
    color: "#111827",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {card.title}
    </div>
  );
}
