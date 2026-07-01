import React from 'react';

export default function DayTimeline({ items = [], isToday, bookingStatus }) {
  const now = new Date();
  const currentHM = 
    String(now.getHours()).padStart(2, '0') + ':' + 
    String(now.getMinutes()).padStart(2, '0');

  const getStatus = (index) => {
    if (!isToday || bookingStatus !== 'confirmed') return 'upcoming';
    
    const itemTime = items[index].time;
    const nextItemTime = items[index + 1] ? items[index + 1].time : '24:00';
    
    if (currentHM >= itemTime && currentHM < nextItemTime) {
      return 'in_progress';
    }
    if (currentHM >= nextItemTime) {
      return 'completed';
    }
    return 'upcoming';
  };

  if (items.length === 0) {
    return (
      <div className="py-10 text-center text-gray-400">
        일정이 없습니다.
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      {items.map((item, index) => {
        const status = getStatus(index);
        const isLast = index === items.length - 1;

        return (
          <div key={index} className="flex relative">
            {/* Timeline Line & Marker */}
            <div className="flex flex-col items-center mr-4">
              <div className="relative flex items-center justify-center w-6 h-6">
                {status === 'completed' && (
                  <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center z-10">
                    <svg className="w-3 h-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                {status === 'in_progress' && (
                  <>
                    <div className="absolute w-4 h-4 bg-[#F5A623] rounded-full animate-ping opacity-75 z-10"></div>
                    <div className="relative w-3 h-3 bg-[#F5A623] rounded-full z-10"></div>
                  </>
                )}
                {status === 'upcoming' && (
                  <div className="w-3 h-3 rounded-full bg-gray-200 z-10"></div>
                )}
              </div>
              
              {!isLast && (
                <div className="w-px h-full bg-gray-200 my-1 flex-1 absolute top-6 bottom-[-8px]"></div>
              )}
            </div>

            {/* Timeline Content */}
            <div className={`pb-8 pt-0.5 w-full ${status === 'completed' ? 'text-gray-400' : 'text-gray-800'}`}>
              <div className={`text-sm font-semibold mb-1 
                ${status === 'in_progress' ? 'text-[#F5A623]' : ''} 
                ${status === 'completed' ? 'text-gray-400' : ''}`}
              >
                {item.time}
              </div>
              <div className={`text-base 
                ${status === 'in_progress' ? 'font-bold' : 'font-medium'}`}
              >
                {item.title}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
