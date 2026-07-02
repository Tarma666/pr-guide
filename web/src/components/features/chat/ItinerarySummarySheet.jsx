import React from 'react';
import { X, Info } from 'lucide-react';

export default function ItinerarySummarySheet({ isOpen, onClose, title, itinerary }) {
  if (!isOpen) return null;

  const hasItinerary = itinerary && Object.keys(itinerary).length > 0;

  return (
    <>
      <div 
        className="fixed inset-0 z-[80] bg-black/40 lg:bg-black/50 transition-opacity" 
        onClick={onClose}
      />
      
      <div 
        className="
          fixed z-[90] bg-white flex flex-col
          inset-x-0 bottom-0 rounded-t-2xl max-h-[80vh]
          transform transition-transform duration-300 ease-out animate-in slide-in-from-bottom lg:slide-in-from-bottom-0
          lg:inset-auto lg:top-1/2 lg:left-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:animate-in lg:fade-in lg:zoom-in-95
          lg:w-full lg:max-w-[480px] lg:rounded-2xl
        "
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h2 className="text-lg font-bold text-gray-900">일정표</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          {!hasItinerary ? (
            <div className="py-10 text-center text-sm text-gray-500">일정 정보가 없습니다</div>
          ) : (
            <div className="space-y-6">
              <div className="font-semibold text-gray-900 mb-2">{title}</div>
              
              {Object.entries(itinerary).map(([dayKey, items]) => (
                <div key={dayKey}>
                  <div className="text-sm font-semibold text-gray-500 pb-2 mb-3 border-b border-gray-100">
                    Day {dayKey}
                  </div>
                  <div className="space-y-3">
                    {items.map((item, idx) => (
                      <div key={idx} className="flex flex-col">
                        <div className="flex items-start">
                          <span className="text-sm text-gray-400 w-14 shrink-0">{item.time}</span>
                          <span className="text-sm text-gray-900 flex-1">{item.title}</span>
                        </div>
                        {item.note && item.note.trim() !== '' && (
                          <div className="flex items-start mt-1 pl-14">
                            <Info className="w-3.5 h-3.5 text-[#F5A623] mr-1.5 shrink-0 mt-0.5" />
                            <span className="text-[12px] text-[#F5A623] leading-snug">{item.note}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
