import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function CalendarRangePicker({ startDate, endDate, onChange, minDate = null }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const isSameDay = (d1, d2) => {
    if (!d1 || !d2) return false;
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  const isBefore = (d1, d2) => {
    if (!d1 || !d2) return false;
    const date1 = new Date(d1);
    date1.setHours(0, 0, 0, 0);
    const date2 = new Date(d2);
    date2.setHours(0, 0, 0, 0);
    return date1.getTime() < date2.getTime();
  };

  const isBetween = (date, start, end) => {
    if (!start || !end) return false;
    const d = new Date(date).setHours(0, 0, 0, 0);
    const s = new Date(start).setHours(0, 0, 0, 0);
    const e = new Date(end).setHours(0, 0, 0, 0);
    return d > s && d < e;
  };

  const handleDateClick = (day) => {
    const clickedDate = new Date(year, month, day);
    if (minDate && isBefore(clickedDate, minDate)) return;
    
    // 만약 둘 다 선택되어 있거나 둘 다 선택 안 되어 있으면 새로운 시작일로 설정
    if ((!startDate && !endDate) || (startDate && endDate)) {
      onChange({ startDate: clickedDate, endDate: null });
    } else if (startDate && !endDate) {
      // 종료일 선택 시
      if (isBefore(clickedDate, startDate)) {
        // 종료일이 시작일보다 빠르면 교체
        onChange({ startDate: clickedDate, endDate: startDate });
      } else {
        onChange({ startDate, endDate: clickedDate });
      }
    }
  };

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyCells = Array.from({ length: firstDay }, (_, i) => i);

  return (
    <div className="w-full bg-white p-4 rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] font-sans border border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-2">
        <button onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="font-bold text-gray-900">
          {year}년 {month + 1}월
        </h2>
        <button onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 mb-2">
        {['일', '월', '화', '수', '목', '금', '토'].map((day) => (
          <div key={day} className="text-center text-xs font-medium text-gray-400 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-y-1">
        {emptyCells.map((_, index) => (
          <div key={`empty-${index}`} className="h-10"></div>
        ))}
        {days.map((day) => {
          const date = new Date(year, month, day);
          const isDisabled = minDate && isBefore(date, minDate);
          const isSelectedStart = isSameDay(date, startDate);
          const isSelectedEnd = isSameDay(date, endDate);
          const isInRange = isBetween(date, startDate, endDate);
          const isToday = isSameDay(date, today);

          return (
            <div
              key={day}
              className={`relative h-10 flex items-center justify-center
                ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}
                ${isInRange ? 'bg-[#FFF4E0]' : ''}
                ${isSelectedStart && endDate ? 'bg-gradient-to-r from-transparent to-[#FFF4E0]' : ''}
                ${isSelectedEnd && startDate ? 'bg-gradient-to-r from-[#FFF4E0] to-transparent' : ''}
                ${isSelectedStart && isSelectedEnd ? 'bg-transparent' : ''}
              `}
              onClick={() => handleDateClick(day)}
            >
              <div
                className={`w-8 h-8 flex items-center justify-center rounded-full text-sm transition-colors z-10
                  ${isDisabled ? 'text-gray-300' : 
                    isSelectedStart || isSelectedEnd ? 'bg-[#F5A623] text-white font-bold' : 'text-gray-700 hover:bg-gray-100'}
                  ${isToday && !isSelectedStart && !isSelectedEnd && !isDisabled ? 'border border-gray-300' : ''}
                `}
              >
                {day}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
