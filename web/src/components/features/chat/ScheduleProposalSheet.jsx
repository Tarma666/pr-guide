import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { X, Plus, Minus, Trash2 } from 'lucide-react';

const dummyBrochureItinerary = {
  1: [
    { time: '09:00', title: '압구정 갤러리아 오픈런 대기' },
    { time: '11:00', title: '가로수길' },
    { time: '13:00', title: '점심 식사 — OO식당' },
  ],
  2: [
    { time: '10:00', title: '북촌 한옥마을' },
    { time: '14:00', title: '인사동 거리 투어' },
  ],
};

export default function ScheduleProposalSheet({
  isOpen,
  onClose,
  onSubmit,
  initialRequest = '',
}) {
  const [mode, setMode] = useState('online');
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const [partySize, setPartySize] = useState(1);
  const [itinerary, setItinerary] = useState({ 1: [{ time: '', title: '' }] });

  useEffect(() => {
    if (isOpen) {
      setMode('online');
      setDateRange([null, null]);
      setPartySize(1);
      setItinerary({ 1: [{ time: '', title: '' }] });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleLoadOriginal = () => {
    // 깊은 복사로 상태 오염 방지
    setItinerary(JSON.parse(JSON.stringify(dummyBrochureItinerary)));
  };

  const addDay = () => {
    const days = Object.keys(itinerary).map(Number);
    const nextDay = days.length > 0 ? Math.max(...days) + 1 : 1;
    setItinerary(prev => ({
      ...prev,
      [nextDay]: [{ time: '', title: '' }]
    }));
  };

  const removeDay = (dayKey) => {
    const keys = Object.keys(itinerary);
    if (keys.length <= 1) return; // 최소 1개 유지
    
    const newItinerary = { ...itinerary };
    delete newItinerary[dayKey];
    setItinerary(newItinerary);
  };

  const addItem = (dayKey) => {
    setItinerary(prev => ({
      ...prev,
      [dayKey]: [...prev[dayKey], { time: '', title: '' }]
    }));
  };

  const removeItem = (dayKey, index) => {
    setItinerary(prev => {
      if (prev[dayKey].length <= 1) return prev; // 최소 1개 유지
      const newItems = [...prev[dayKey]];
      newItems.splice(index, 1);
      return {
        ...prev,
        [dayKey]: newItems
      };
    });
  };

  const updateItem = (dayKey, index, field, value) => {
    setItinerary(prev => {
      const newItems = [...prev[dayKey]];
      newItems[index] = { ...newItems[index], [field]: value };
      return {
        ...prev,
        [dayKey]: newItems
      };
    });
  };

  const handleSubmit = () => {
    if (!startDate) return;

    const formatDate = (date) => {
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const bookingData = {
      mode,
      startDate: formatDate(startDate),
      endDate: endDate ? formatDate(endDate) : formatDate(startDate),
      partySize,
      request: initialRequest,
      itinerary,
      price: 150000, // 임의값
      status: 'proposed',
    };

    if (onSubmit) {
      onSubmit(bookingData);
    }
    onClose();
  };

  return (
    <>
      <div 
        className="fixed inset-0 z-[60] bg-black/40 lg:bg-black/50 transition-opacity" 
        onClick={onClose}
      />
      
      <div 
        className="
          fixed z-[70] bg-white flex flex-col
          inset-x-0 bottom-0 rounded-t-2xl max-h-[90dvh]
          transform transition-transform duration-300 ease-out animate-in slide-in-from-bottom lg:slide-in-from-bottom-0
          lg:inset-auto lg:top-1/2 lg:left-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:animate-in lg:fade-in lg:zoom-in-95
          lg:w-full lg:max-w-[500px] lg:rounded-2xl lg:max-h-[90vh]
        "
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h2 className="text-lg font-bold text-gray-900">일정 제안하기</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-8">
          
          {/* 기본 정보 */}
          <section className="space-y-6">
            <h3 className="text-base font-bold text-gray-900">기본 정보</h3>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">투어 방식</label>
              <div className="flex p-1 bg-gray-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('online')}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                    mode === 'online' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  온라인
                </button>
                <button
                  type="button"
                  onClick={() => setMode('offline')}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                    mode === 'offline' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  오프라인
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">날짜 범위</label>
              <div className="flex justify-center bg-gray-50 p-4 rounded-xl">
                <DatePicker
                  selectsRange={true}
                  startDate={startDate}
                  endDate={endDate}
                  onChange={(update) => setDateRange(update)}
                  inline
                  minDate={new Date()}
                  calendarClassName="border-0 bg-transparent !w-full !font-sans shadow-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">인원</label>
              <div className="flex items-center space-x-3">
                <button 
                  onClick={() => setPartySize(Math.max(1, partySize - 1))}
                  className="p-1 border border-gray-300 rounded-full text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                  disabled={partySize <= 1}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-6 text-center font-medium text-gray-900">{partySize}</span>
                <button 
                  onClick={() => setPartySize(partySize + 1)}
                  className="p-1 border border-gray-300 rounded-full text-gray-500 hover:bg-gray-100"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {initialRequest && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">요청사항 (참고용)</label>
                <div className="w-full p-3 text-sm bg-gray-50 border border-gray-200 rounded-xl text-gray-600 whitespace-pre-wrap">
                  {initialRequest}
                </div>
              </div>
            )}
          </section>

          <hr className="border-gray-100" />

          {/* 일정표 */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">일정표</h3>
              <button 
                onClick={handleLoadOriginal}
                className="text-xs font-medium text-[#F5A623] hover:text-[#E08C10] px-2 py-1 bg-[#FFF4E0] rounded-md transition-colors"
              >
                원본 불러오기
              </button>
            </div>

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
                        disabled={Object.keys(itinerary).length <= 1}
                        className="text-xs flex items-center font-medium text-red-500 hover:text-red-700 disabled:opacity-30 transition-colors"
                      >
                        <Trash2 className="w-3 h-3 mr-0.5" /> Day 삭제
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {items.map((item, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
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
                          disabled={items.length <= 1}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md disabled:opacity-30 disabled:hover:bg-transparent shrink-0 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={addDay}
              className="w-full py-2.5 mt-2 flex items-center justify-center text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <Plus className="w-4 h-4 mr-1" /> Day 추가
            </button>
          </section>

        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-100 bg-white shrink-0 lg:rounded-b-2xl">
          <button
            onClick={handleSubmit}
            disabled={!startDate}
            className={`w-full py-3.5 text-base font-semibold rounded-xl transition-colors ${
              startDate
                ? 'bg-[#F5A623] text-white hover:bg-[#E08C10]'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            제안 보내기
          </button>
        </div>
      </div>
    </>
  );
}
