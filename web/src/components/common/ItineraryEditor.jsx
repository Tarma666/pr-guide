import React, { useState } from 'react';
import { Plus, Trash2, X, Info, GripVertical, ChevronDown } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { clsx } from 'clsx';

function SortableDayCard({ 
  stableId,
  dayKey, 
  items, 
  minDays, 
  minItemsPerDay, 
  totalDays,
  onAddItem, 
  onRemoveDay, 
  onUpdateItem, 
  onRemoveItem 
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: stableId });

  const [isExpanded, setIsExpanded] = useState(true);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="p-4 bg-gray-50 rounded-xl border border-gray-200 shadow-sm overflow-hidden transition-all duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button 
            type="button" 
            {...attributes} 
            {...listeners} 
            className="p-1.5 text-gray-400 hover:text-gray-700 cursor-grab active:cursor-grabbing rounded"
            style={{ touchAction: 'none' }}
          >
            <GripVertical className="w-5 h-5" />
          </button>
          <div 
            className="flex items-center gap-2 cursor-pointer select-none"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <h4 className="font-semibold text-gray-800">Day {dayKey}</h4>
            <ChevronDown className={clsx(
              "w-4 h-4 text-gray-400 transition-transform duration-300",
              isExpanded && "rotate-180"
            )} />
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => onAddItem(dayKey)}
            className="text-xs flex items-center font-medium text-blue-600 hover:text-blue-800 transition-colors"
          >
            <Plus className="w-3 h-3 mr-0.5" /> 항목 추가
          </button>
          <button 
            onClick={() => onRemoveDay(dayKey)}
            disabled={totalDays <= minDays}
            className="text-xs flex items-center font-medium text-red-500 hover:text-red-700 disabled:opacity-30 transition-colors"
          >
            <Trash2 className="w-3 h-3 mr-0.5" /> Day 삭제
          </button>
        </div>
      </div>
      
      <div 
        className={clsx(
          "grid transition-all duration-300 ease-in-out",
          isExpanded ? "grid-rows-[1fr] opacity-100 mt-3" : "grid-rows-[0fr] opacity-0 mt-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-2 pl-8 pt-1">
            {items.map((item, idx) => (
              <div 
                key={idx} 
                className={`p-2.5 rounded-lg border transition-colors ${
                  item.note && item.note.trim() !== ''
                    ? 'border-[#F5A623] bg-[#FFF4E0]/30'
                    : 'border-transparent'
                }`}
              >
                <div className="flex gap-2 items-center">
                  <input
                    type="time"
                    value={item.time}
                    onChange={(e) => onUpdateItem(dayKey, idx, 'time', e.target.value)}
                    className="p-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F5A623]"
                  />
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => onUpdateItem(dayKey, idx, 'title', e.target.value)}
                    placeholder="일정 내용"
                    className="flex-1 p-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F5A623]"
                  />
                  <button
                    onClick={() => onRemoveItem(dayKey, idx)}
                    disabled={items.length <= minItemsPerDay}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md disabled:opacity-30 disabled:hover:bg-transparent shrink-0 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center mt-2">
                  <div className="flex-1 flex items-center px-2.5 py-1.5 bg-white border border-[#F5A623] rounded-md shadow-sm">
                    <Info className="w-3.5 h-3.5 text-[#F5A623] mr-1.5 shrink-0" />
                    <input
                      type="text"
                      value={item.note || ''}
                      onChange={(e) => onUpdateItem(dayKey, idx, 'note', e.target.value)}
                      placeholder="메모 (선택) — 영업일, 준비물 등 여행자에게 알릴 내용"
                      className="flex-1 text-[12px] bg-transparent border-none focus:outline-none text-gray-700 placeholder:text-gray-400 p-0"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ItineraryEditor({
  value,
  onChange,
  minDays = 1,
  minItemsPerDay = 1
}) {
  const itinerary = value;
  const dayKeys = Object.keys(itinerary).sort((a, b) => Number(a) - Number(b));

  const dndIds = React.useRef([]);
  if (dndIds.current.length !== dayKeys.length) {
    if (dndIds.current.length < dayKeys.length) {
      const needed = dayKeys.length - dndIds.current.length;
      for (let i = 0; i < needed; i++) {
        dndIds.current.push(`dnd-${Math.random().toString(36).substr(2, 9)}`);
      }
    } else {
      dndIds.current = dndIds.current.slice(0, dayKeys.length);
    }
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 5 } })
  );

  const addDay = () => {
    const days = dayKeys.map(Number);
    const nextDay = days.length > 0 ? Math.max(...days) + 1 : 1;
    onChange({
      ...itinerary,
      [nextDay]: [{ time: '', title: '', note: '' }]
    });
  };

  const removeDay = (dayKey) => {
    if (dayKeys.length <= minDays) return;
    
    const indexToRemove = dayKeys.indexOf(String(dayKey));
    if (indexToRemove !== -1) {
      dndIds.current.splice(indexToRemove, 1);
    }

    const newItinerary = { ...itinerary };
    delete newItinerary[dayKey];

    const reindexedItinerary = {};
    Object.keys(newItinerary)
      .sort((a, b) => Number(a) - Number(b))
      .forEach((oldKey, index) => {
        reindexedItinerary[index + 1] = newItinerary[oldKey];
      });

    onChange(reindexedItinerary);
  };

  const addItem = (dayKey) => {
    onChange({
      ...itinerary,
      [dayKey]: [...itinerary[dayKey], { time: '', title: '', note: '' }]
    });
  };

  const removeItem = (dayKey, index) => {
    if (itinerary[dayKey].length <= minItemsPerDay) return;
    const newItems = [...itinerary[dayKey]];
    newItems.splice(index, 1);
    onChange({
      ...itinerary,
      [dayKey]: newItems
    });
  };

  const updateItem = (dayKey, index, field, val) => {
    const newItems = [...itinerary[dayKey]];
    newItems[index] = { ...newItems[index], [field]: val };
    onChange({
      ...itinerary,
      [dayKey]: newItems
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = dndIds.current.indexOf(String(active.id));
      const newIndex = dndIds.current.indexOf(String(over.id));
      
      if (oldIndex !== -1 && newIndex !== -1) {
        dndIds.current = arrayMove(dndIds.current, oldIndex, newIndex);
        
        const reorderedKeys = arrayMove(dayKeys, oldIndex, newIndex);
        const newItinerary = {};
        
        reorderedKeys.forEach((oldKey, index) => {
          newItinerary[index + 1] = itinerary[oldKey];
        });
        onChange(newItinerary);
      }
    }
  };

  return (
    <div className="space-y-6">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={dndIds.current} strategy={verticalListSortingStrategy}>
          <div className="space-y-6">
            {dayKeys.map((dayKey, index) => {
              const stableId = dndIds.current[index];
              return (
                <SortableDayCard 
                  key={stableId}
                  stableId={stableId}
                  dayKey={dayKey}
                  items={itinerary[dayKey]}
                  minDays={minDays}
                  minItemsPerDay={minItemsPerDay}
                  totalDays={dayKeys.length}
                  onAddItem={addItem}
                  onRemoveDay={removeDay}
                  onUpdateItem={updateItem}
                  onRemoveItem={removeItem}
                />
              );
            })}
          </div>
        </SortableContext>
      </DndContext>

      <button
        onClick={addDay}
        className="w-full py-2.5 mt-2 flex items-center justify-center text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
      >
        <Plus className="w-4 h-4 mr-1" /> Day 추가
      </button>
    </div>
  );
}
