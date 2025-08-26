// src/pages/KanbanWrapper.jsx

import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';

import BoardsList from './BoardsList';
import Column from './Column';
import Card from './Card';

export default function KanbanWrapper() {
  // Track what is being dragged
  const [activeItem, setActiveItem] = useState(null);
  const [activeType, setActiveType] = useState(null); // 'board', 'column', 'card'

  // Setup sensors for mouse and touch
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor)
  );

  // When drag starts
  const handleDragStart = (event) => {
    const { active } = event;
    setActiveItem(active.data.current?.item);
    setActiveType(active.data.current?.type);
  };

  // When drag ends
  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    // This is where you handle the move logic
    // e.g., move card between columns or boards
    // Use `activeType` to distinguish cards, columns, boards
    console.log('Moved:', activeType, active.id, '→', over.id);

    // Reset active item
    setActiveItem(null);
    setActiveType(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext strategy={horizontalListSortingStrategy} items={[]}>
        <BoardsList />
      </SortableContext>

      <DragOverlay>
        {activeItem && activeType === 'card' && <Card card={activeItem} />}
        {activeItem && activeType === 'column' && <Column column={activeItem} />}
        {/* You can also add a custom overlay for boards if needed */}
      </DragOverlay>
    </DndContext>
  );
}
