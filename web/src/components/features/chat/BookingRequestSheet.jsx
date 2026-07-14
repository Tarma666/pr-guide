import React, { useState, useEffect } from 'react';
import CalendarRangePicker from '../../common/CalendarRangePicker';
import { X, Plus, Minus } from 'lucide-react';
import useScrollLock from '../../../hooks/useScrollLock';

export default function BookingRequestSheet({
  isOpen,
  onClose,
  onSubmit,
  onlineAvailable = true,
  offlineAvailable = true,
  onlinePrice = 50000,
  offlinePrice = 120000,
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  useScrollLock(isOpen);

  const [mode, setMode] = useState('online');
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const [adults, setAdults] = useState(1);
  const [childrenCount, setChildrenCount] = useState(0);
  const [requestText, setRequestText] = useState('');
  const [totalPrice, setTotalPrice] = useState('');
  const [isPriceManuallyEdited, setIsPriceManuallyEdited] = useState(false);

  const currentUnitPrice = mode === 'online' ? (onlinePrice || 0) : (offlinePrice || 0);

  const getDays = () => {
    if (!startDate) return 0;
    const end = endDate || startDate;
    const diffTime = Math.abs(new Date(end) - new Date(startDate));
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  useEffect(() => {
    if (!isPriceManuallyEdited) {
      const days = getDays();
      if (days > 0 && currentUnitPrice > 0) {
        setTotalPrice(String(currentUnitPrice * days));
      } else {
        setTotalPrice('');
      }
    }
  }, [startDate, endDate, mode, currentUnitPrice, isPriceManuallyEdited]);

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarPosition, setCalendarPosition] = useState('bottom');
  const calendarRef = React.useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setIsCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Initial mode setup
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setIsAnimating(true)));

      if (onlineAvailable) {
        setMode('online');
      } else if (offlineAvailable) {
        setMode('offline');
      }
      setDateRange([null, null]);
      setAdults(1);
      setChildrenCount(0);
      setRequestText('');
      setTotalPrice('');
      setIsPriceManuallyEdited(false);
    } else {
      setIsAnimating(false);
    }
  }, [isOpen, onlineAvailable, offlineAvailable]);

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && !isOpen) setShouldRender(false);
  };

  if (!shouldRender) return null;

  const handleDateChange = ({ startDate: start, endDate: end }) => {
    setDateRange([start, end]);
    if (start && end) {
      setIsCalendarOpen(false);
    }
  };

  const formatDisplayDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}.${m}.${day}`;
  };

  const handleCalendarToggle = (e) => {
    if (!isCalendarOpen) {
      const rect = e.currentTarget.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setCalendarPosition(spaceBelow < 380 ? 'top' : 'bottom');
      setIsCalendarOpen(true);
    } else {
      setIsCalendarOpen(false);
    }
  };

  const handleSubmit = () => {
    if (!startDate) return;

    // Format YYYY-MM-DD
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
      partySize: adults + childrenCount,
      request: requestText.trim() || null,
      price: Number(totalPrice) || 0,
    };

    console.log('Booking Request:', bookingData);
    if (onSubmit) {
      onSubmit(bookingData);
    }
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 z-[60] transition-colors duration-300 pointer-events-auto
          ${isAnimating ? 'bg-black/40 lg:bg-black/50' : 'bg-transparent'}
        `}
        onClick={onClose}
        onTransitionEnd={handleTransitionEnd}
      />
      
      {/* Sheet / Modal Container */}
      <div 
        className={`
          fixed z-[70] bg-white flex flex-col
          inset-x-0 bottom-0 rounded-t-2xl max-h-[90dvh]
          lg:inset-auto lg:top-1/2 lg:left-1/2
          lg:w-full lg:max-w-[480px] lg:rounded-2xl lg:max-h-[90vh]
          transform transition-all duration-300 ease-out
          ${isAnimating ? 'translate-y-0 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:scale-100 opacity-100' : 'translate-y-full lg:-translate-x-1/2 lg:-translate-y-1/2 lg:scale-95 lg:opacity-0 opacity-0'}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h2 className="text-lg font-bold text-gray-900">예약 신청</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-8">
          
          {/* 1. 모드 선택 탭 */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">투어 방식</h3>
            <div className="flex p-1 bg-gray-100 rounded-lg">
              <button
                type="button"
                disabled={!onlineAvailable}
                onClick={() => setMode('online')}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                  mode === 'online' 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700 disabled:opacity-40 disabled:hover:text-gray-500'
                }`}
              >
                온라인
              </button>
              <button
                type="button"
                disabled={!offlineAvailable}
                onClick={() => setMode('offline')}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                  mode === 'offline' 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700 disabled:opacity-40 disabled:hover:text-gray-500'
                }`}
              >
                오프라인
              </button>
            </div>
          </section>

          {/* 2. 날짜 선택 */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">일정 선택</h3>
            <div className="relative" ref={calendarRef}>
              <div 
                onClick={handleCalendarToggle}
                className="border border-gray-200 rounded-xl overflow-hidden cursor-pointer bg-white w-full p-3 text-sm text-center"
              >
                {startDate ? (
                  <span className="text-gray-900">
                    {formatDisplayDate(startDate)} - {endDate ? formatDisplayDate(endDate) : ''}
                  </span>
                ) : (
                  <span className="text-gray-400">시작일 - 종료일</span>
                )}
              </div>
              
              {isCalendarOpen && (
                <div className={`absolute left-0 w-full z-50 ${calendarPosition === 'top' ? 'bottom-[calc(100%+8px)]' : 'top-[calc(100%+8px)]'}`}>
                  <CalendarRangePicker 
                    startDate={startDate}
                    endDate={endDate}
                    onChange={handleDateChange}
                    minDate={new Date()}
                  />
                </div>
              )}
            </div>
          </section>

          {/* 3. 인원 선택 */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">인원</h3>
            <div className="space-y-4">
              {/* 성인 */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">성인</span>
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => setAdults(Math.max(0, adults - 1))}
                    className="p-1 border border-gray-300 rounded-full text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                    disabled={adults <= 0}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center font-medium text-gray-900">{adults}</span>
                  <button 
                    onClick={() => setAdults(adults + 1)}
                    className="p-1 border border-gray-300 rounded-full text-gray-500 hover:bg-gray-100"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 어린이 */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">어린이</span>
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                    className="p-1 border border-gray-300 rounded-full text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                    disabled={childrenCount <= 0}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center font-medium text-gray-900">{childrenCount}</span>
                  <button 
                    onClick={() => setChildrenCount(childrenCount + 1)}
                    className="p-1 border border-gray-300 rounded-full text-gray-500 hover:bg-gray-100"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 4. 예상 금액 */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">예상 금액 (여행 전체 기간 총액)</h3>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₩</span>
              <input 
                type="number"
                value={totalPrice}
                onChange={(e) => {
                  setTotalPrice(e.target.value);
                  setIsPriceManuallyEdited(true);
                }}
                className="w-full pl-8 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] font-medium [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                placeholder="0"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1.5">
              여행 전체 기간에 대한 총 금액이에요. 자유롭게 수정하실 수 있어요.
            </p>
          </section>

          {/* 5. 요청사항 */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">요청사항 <span className="text-xs text-gray-400 font-normal">(선택)</span></h3>
            <textarea
              value={requestText}
              onChange={(e) => setRequestText(e.target.value)}
              placeholder="가이드에게 전달할 요청사항을 입력해주세요."
              className="w-full p-3 text-sm bg-gray-50 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-1 focus:ring-[#F5A623]"
              rows={3}
            />
          </section>
        </div>

        {/* Footer Area */}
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
            예약 신청하기
          </button>
        </div>
      </div>
    </>
  );
}
