'use client'

import React, { useState, useEffect } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import {
  useSortable,
} from '@dnd-kit/utilities'
import { CSS } from '@dnd-kit/utilities'
import { MobileButton } from '@/components/ui/MobileButton'

interface SortingItem {
  id: string
  content: string
  correctOrder: number
}

interface SortingTaskProps {
  items: string[]
  correctOrder: number[]
  instruction: string
  onAnswer: (answer: string) => void
  disabled?: boolean
}

// 可排序项组件
function SortableItem({
  id,
  content,
  index,
  disabled = false
}: {
  id: string
  content: string
  index: number
  disabled?: boolean
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`p-4 bg-white rounded-lg border-2 cursor-move transition-all ${
        isDragging 
          ? 'border-primary shadow-lg scale-105 z-50' 
          : 'border-gray-300 hover:border-gray-400'
      } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-center">
        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mr-3">
          <span className="text-primary font-semibold text-sm">
            {index + 1}
          </span>
        </div>
        <span className="flex-1 text-gray-800">
          {content}
        </span>
        {!disabled && (
          <div className="flex flex-col gap-1 text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 8h16M4 16h16"
              />
            </svg>
          </div>
        )}
      </div>
    </div>
  )
}

export function SortingTask({ 
  items, 
  correctOrder, 
  instruction, 
  onAnswer, 
  disabled = false 
}: SortingTaskProps) {
  const [sortedItems, setSortedItems] = useState<SortingItem[]>(
    items.map((item, index) => ({
      id: `item-${index}`,
      content: item,
      correctOrder: correctOrder[index]
    }))
  )

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id && !disabled) {
      const oldIndex = sortedItems.findIndex(item => item.id === active.id)
      const newIndex = sortedItems.findIndex(item => item.id === over.id)
      
      setSortedItems(items => arrayMove(items, oldIndex, newIndex))
    }
  }

  const handleSubmit = () => {
    const userOrder = sortedItems.map(item => item.correctOrder).join(',')
    onAnswer(userOrder)
  }

  const isCorrect = () => {
    return sortedItems.every((item, index) => item.correctOrder === correctOrder[index])
  }

    return (
    <div className="space-y-4">
      <p className="text-sm text-gray-700 font-medium">{instruction}</p>
      
      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={sortedItems.map(item => item.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg border-2 border-gray-200">
            {sortedItems.map((item, index) => (
              <SortableItem
                key={item.id}
                id={item.id}
                content={item.content}
                index={index}
                disabled={disabled}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* 提示信息 */}
      {!disabled && (
        <div className="text-center text-sm text-text-secondary">
          <p>拖拽上方卡片调整顺序</p>
          {isCorrect() && (
            <p className="text-success font-medium mt-1">✓ 顺序正确！</p>
          )}
        </div>
      )}

      {/* 提交按钮 */}
      {!disabled && (
        <MobileButton
          variant="primary"
          fullWidth
          onClick={handleSubmit}
        >
          确认排序
        </MobileButton>
      )}
    </div>
  )
}