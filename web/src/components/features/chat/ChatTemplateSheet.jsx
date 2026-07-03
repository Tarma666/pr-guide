import React, { useState, useEffect, useRef } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { ChevronLeft, Calendar, Users, DollarSign, Edit3, X, Plus, Minus } from 'lucide-react';
import useScrollLock from '../../../hooks/useScrollLock';

export default function ChatTemplateSheet({ isOpen, onClose, onSelect }) {
  const [view, setView] = useState('list'); // 'list' | 'date' | 'guests'
  
  // Date Picker State
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;

  // Guests State
  const [adults, setAdults] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);

  const sheetRef = useRef(null);

  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  useScrollLock(isOpen);

  // Reset view when opened
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setIsAnimating(true)));

      setView('list');
      setDateRange([null, null]);
      setAdults(2);
      setChildrenCount(0);
    } else {
      setIsAnimating(false);
    }
  }, [isOpen]);

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && !isOpen) setShouldRender(false);
  };

  if (!shouldRender) return null;

  const handleDateConfirm = () => {
    if (startDate && endDate) {
      const startMonth = startDate.getMonth() + 1;
      const startDay = startDate.getDate();
      const endMonth = endDate.getMonth() + 1;
      const endDay = endDate.getDate();
      onSelect(`${startMonth}월 ${startDay}일 ~ ${endMonth}월 ${endDay}일 가능한가요?`);
    } else if (startDate) {
      const startMonth = startDate.getMonth() + 1;
      const startDay = startDate.getDate();
      onSelect(`${startMonth}월 ${startDay}일 가능한가요?`);
    }
  };

  const handleGuestsConfirm = () => {
    onSelect(`성인 ${adults}명, 어린이 ${childrenCount}명 가능한가요?`);
  };

  const renderContent = () => {
    if (view === 'date') {
      return (
        <div className="p-4 animate-in slide-in-from-right-4 duration-200">
          <div className="flex items-center mb-4">
            <button onClick={() => setView('list')} className="p-1 mr-2 text-gray-500 rounded-full hover:bg-gray-100">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-semibold text-gray-900">날짜 선택</h3>
          </div>
          <div className="flex justify-center mb-6">
            <DatePicker
              selectsRange={true}
              startDate={startDate}
              endDate={endDate}
              onChange={(update) => {
                setDateRange(update);
              }}
              inline
              minDate={new Date()}
              calendarClassName="border-0 !w-full !font-sans shadow-none bg-transparent"
            />
          </div>
          <button
            onClick={handleDateConfirm}
            disabled={!startDate}
            className="w-full py-3.5 text-sm font-semibold text-white bg-[#F5A623] rounded-xl hover:bg-[#E09315] disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
          >
            확인
          </button>
        </div>
      );
    }

    if (view === 'guests') {
      return (
        <div className="p-4 animate-in slide-in-from-right-4 duration-200">
          <div className="flex items-center mb-6">
            <button onClick={() => setView('list')} className="p-1 mr-2 text-gray-500 rounded-full hover:bg-gray-100">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-semibold text-gray-900">인원 선택</h3>
          </div>
          
          <div className="space-y-6 mb-8 px-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="block text-base font-medium text-gray-900">성인</span>
                <span className="block text-xs text-gray-500">만 12세 이상</span>
              </div>
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setAdults(Math.max(1, adults - 1))}
                  className="p-1.5 border border-gray-300 rounded-full text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  disabled={adults <= 1}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-4 text-center font-medium text-gray-900">{adults}</span>
                <button 
                  onClick={() => setAdults(adults + 1)}
                  className="p-1.5 border border-gray-300 rounded-full text-gray-500 hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="block text-base font-medium text-gray-900">어린이</span>
                <span className="block text-xs text-gray-500">만 2세 ~ 11세</span>
              </div>
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                  className="p-1.5 border border-gray-300 rounded-full text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  disabled={childrenCount <= 0}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-4 text-center font-medium text-gray-900">{childrenCount}</span>
                <button 
                  onClick={() => setChildrenCount(childrenCount + 1)}
                  className="p-1.5 border border-gray-300 rounded-full text-gray-500 hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleGuestsConfirm}
            className="w-full py-3.5 text-sm font-semibold text-white bg-[#F5A623] rounded-xl hover:bg-[#E09315] transition-colors"
          >
            확인
          </button>
        </div>
      );
    }

    return (
      <div className="p-4">
        <div className="flex justify-between items-center mb-4 lg:hidden">
          <h3 className="text-lg font-semibold text-gray-900">문의 템플릿</h3>
          <button onClick={onClose} className="p-1 text-gray-500 rounded-full hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>
        <ul className="space-y-1">
          <li>
            <button 
              onClick={() => setView('date')}
              className="flex items-center w-full p-3 text-left transition-colors rounded-xl hover:bg-gray-50"
            >
              <div className="flex items-center justify-center w-10 h-10 mr-3 bg-orange-50 rounded-full text-[#F5A623]">
                <Calendar className="w-5 h-5" />
              </div>
              <span className="font-medium text-gray-900">날짜 문의</span>
            </button>
          </li>
          <li>
            <button 
              onClick={() => setView('guests')}
              className="flex items-center w-full p-3 text-left transition-colors rounded-xl hover:bg-gray-50"
            >
              <div className="flex items-center justify-center w-10 h-10 mr-3 bg-blue-50 rounded-full text-blue-500">
                <Users className="w-5 h-5" />
              </div>
              <span className="font-medium text-gray-900">인원 문의</span>
            </button>
          </li>
          <li>
            <button 
              onClick={() => onSelect('가격 견적 부탁드립니다.')}
              className="flex items-center w-full p-3 text-left transition-colors rounded-xl hover:bg-gray-50"
            >
              <div className="flex items-center justify-center w-10 h-10 mr-3 bg-green-50 rounded-full text-green-500">
                <DollarSign className="w-5 h-5" />
              </div>
              <span className="font-medium text-gray-900">가격 문의</span>
            </button>
          </li>
          <li>
            <button 
              onClick={onClose}
              className="flex items-center w-full p-3 text-left transition-colors rounded-xl hover:bg-gray-50"
            >
              <div className="flex items-center justify-center w-10 h-10 mr-3 bg-gray-100 rounded-full text-gray-600">
                <Edit3 className="w-5 h-5" />
              </div>
              <span className="font-medium text-gray-900">직접 입력</span>
            </button>
          </li>
        </ul>
      </div>
    );
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 z-40 transition-colors duration-300 pointer-events-auto
          ${isAnimating ? 'bg-black/40 lg:bg-transparent' : 'bg-transparent lg:bg-transparent'}
        `}
        onClick={onClose}
        onTransitionEnd={handleTransitionEnd}
      />
      
      {/* Container */}
      <div 
        ref={sheetRef}
        className={`
          fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-2xl shadow-2xl
          lg:absolute lg:inset-x-auto lg:bottom-[calc(100%+12px)] lg:left-0 lg:w-[320px] 
          lg:rounded-2xl lg:shadow-[0_4px_24px_rgba(0,0,0,0.12)] lg:border lg:border-gray-100
          transform transition-all duration-300 ease-out
          ${isAnimating ? 'translate-y-0 lg:scale-100 opacity-100' : 'translate-y-full lg:translate-y-0 lg:scale-95 lg:opacity-0 opacity-0'}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile handle */}
        <div className="flex justify-center w-full pt-3 pb-1 lg:hidden">
          <div className="w-12 h-1.5 bg-gray-300 rounded-full"></div>
        </div>

        <div className="overflow-hidden">
          {renderContent()}
        </div>
      </div>
    </>
  );
}
