import React from 'react';
import { useTranslation } from 'react-i18next';

export default function TripDayStrip({ startDate, endDate, selectedDay, onSelectDay }) {
  const { t } = useTranslation();
  
  // Calculate total days
  const start = new Date(startDate);
  const end = new Date(endDate);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1);

  const days = Array.from({ length: diffDays }).map((_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return {
      dayIndex: i + 1,
      dateLabel: `${month}/${day}`
    };
  });

  return (
    <>
      {/* Mobile: Horizontal Strip */}
      <div className="lg:hidden w-full overflow-x-auto no-scrollbar py-4 px-4 border-b border-gray-100">
        <div className="flex items-center space-x-6 min-w-max">
          {days.map((item) => {
            const isSelected = selectedDay === item.dayIndex;
            return (
              <div 
                key={item.dayIndex} 
                className="flex flex-col items-center cursor-pointer"
                onClick={() => onSelectDay(item.dayIndex)}
              >
                <div 
                  className={`w-6 h-6 rounded-full flex items-center justify-center mb-2 transition-colors
                    ${isSelected ? 'bg-[#F5A623]' : 'border border-gray-300'}`}
                >
                  {isSelected && <div className="w-2 h-2 bg-white rounded-full"></div>}
                </div>
                <span className={`text-sm font-semibold ${isSelected ? 'text-[#F5A623]' : 'text-gray-800'}`}>
                  Day {item.dayIndex}
                </span>
                <span className={`text-xs ${isSelected ? 'text-gray-600' : 'text-gray-400'}`}>
                  {item.dateLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* PC: Vertical List */}
      <div className="hidden lg:flex flex-col space-y-1 mt-2">
        {days.map((item) => {
          const isSelected = selectedDay === item.dayIndex;
          return (
            <div 
              key={item.dayIndex}
              onClick={() => onSelectDay(item.dayIndex)}
              className={`flex items-center px-4 py-3 cursor-pointer transition-colors
                ${isSelected ? 'bg-orange-50 border-l-4 border-[#F5A623]' : 'border-l-4 border-transparent hover:bg-gray-50'}`}
            >
              <span className={`text-sm font-semibold mr-2 ${isSelected ? 'text-[#F5A623]' : 'text-gray-800'}`}>
                Day {item.dayIndex}
              </span>
              <span className={`text-sm ${isSelected ? 'text-[#F5A623]' : 'text-gray-400'}`}>
                / {item.dateLabel}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}
