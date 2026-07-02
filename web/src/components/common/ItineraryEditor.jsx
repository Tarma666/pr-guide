import React from 'react';
import { Plus, Minus, Trash2, X, Info } from 'lucide-react';

export default function ItineraryEditor({
  value,
  onChange,
  minDays = 1,
  minItemsPerDay = 1
}) {
  const itinerary = value;

  const addDay = () => {
    const days = Object.keys(itinerary).map(Number);
    const nextDay = days.length > 0 ? Math.max(...days) + 1 : 1;
    onChange({
      ...itinerary,
      [nextDay]: [{ time: '', title: '', note: '' }]
    });
  };

  const removeDay = (dayKey) => {
    const keys = Object.keys(itinerary);
    if (keys.length <= minDays) return; // 최소 minDays 유지
    
    const newItinerary = { ...itinerary };
    delete newItinerary[dayKey];
    onChange(newItinerary);
  };

  const addItem = (dayKey) => {
    onChange({
      ...itinerary,
      [dayKey]: [...itinerary[dayKey], { time: '', title: '', note: '' }]
    });
  };

  const removeItem = (dayKey, index) => {
    if (itinerary[dayKey].length <= minItemsPerDay) return; // 최소 minItemsPerDay 유지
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

  return (
    <div className="space-y-6">
      {Object.entries(itinerary).map(([dayKey, items], dIdx) => (
        <div key={dayKey} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-gray-800">Day {dayKey}</h4>
            <div className="flex gap-3">
              <button 
                onClick={() => addItem(dayKey)}
                className="text-xs flex items-center font-medium text-blue-600 hover:text-blue-800 transition-colors"
              >
                <Plus className="w-3 h-3 mr-0.5" /> 항목 추가
              </button>
              <button 
                onClick={() => removeDay(dayKey)}
                disabled={Object.keys(itinerary).length <= minDays}
                className="text-xs flex items-center font-medium text-red-500 hover:text-red-700 disabled:opacity-30 transition-colors"
              >
                <Trash2 className="w-3 h-3 mr-0.5" /> Day 삭제
              </button>
            </div>
          </div>
          
          <div className="space-y-2">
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
                    onChange={(e) => updateItem(dayKey, idx, 'time', e.target.value)}
                    className="p-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F5A623]"
                  />
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => updateItem(dayKey, idx, 'title', e.target.value)}
                    placeholder="일정 내용"
                    className="flex-1 p-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F5A623]"
                  />
                  <button
                    onClick={() => removeItem(dayKey, idx)}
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
                      onChange={(e) => updateItem(dayKey, idx, 'note', e.target.value)}
                      placeholder="메모 (선택) — 영업일, 준비물 등 여행자에게 알릴 내용"
                      className="flex-1 text-[12px] bg-transparent border-none focus:outline-none text-gray-700 placeholder:text-gray-400 p-0"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      <button
        onClick={addDay}
        className="w-full py-2.5 mt-2 flex items-center justify-center text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
      >
        <Plus className="w-4 h-4 mr-1" /> Day 추가
      </button>
    </div>
  );
}
