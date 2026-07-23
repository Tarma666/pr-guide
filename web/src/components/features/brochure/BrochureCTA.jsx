import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MessageCircle, Plus, Minus, X, Calendar as CalendarIcon, Users } from 'lucide-react';
import CalendarRangePicker from '../../common/CalendarRangePicker';
import { useAuthStore } from '../../../stores/authStore';
import { useUiStore } from '../../../stores/uiStore';
import useScrollLock from '../../../hooks/useScrollLock';

export default function BrochureCTA({
  brochureId,
  guideId,
  onlineAvailable,
  offlineAvailable,
  onlinePrice,
  offlinePrice,
  responseHoursNote,
}) {
  const { t } = useTranslation();
  const { isLoggedIn, user, role } = useAuthStore();
  const { openModal } = useUiStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState(onlineAvailable ? 'online' : 'offline');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [guests, setGuests] = useState(1);
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarPosition, setCalendarPosition] = useState('bottom');
  const calendarRef = React.useRef(null);
  const [shouldRender, setShouldRender] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  useScrollLock(isBottomSheetOpen);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setIsCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isBottomSheetOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setIsAnimating(true)));
    } else {
      setIsAnimating(false);
    }
  }, [isBottomSheetOpen]);

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && !isBottomSheetOpen) setShouldRender(false);
  };

  const currentPrice = mode === 'online' ? onlinePrice : offlinePrice;

  const handleChatClick = () => {
    if (!isLoggedIn) {
      openModal('auth', { mode: 'login' });
    } else {
      console.log('채팅 연동 예정');
    }
  };

  const handleDateChange = ({ startDate: start, endDate: end }) => {
    setStartDate(start);
    setEndDate(end);
    if (start && end) {
      setIsCalendarOpen(false);
    }
  };

  const formatDate = (date) => {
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
      // 캘린더 예상 높이 대략 350px 고려
      setCalendarPosition(spaceBelow < 380 ? 'top' : 'bottom');
      setIsCalendarOpen(true);
    } else {
      setIsCalendarOpen(false);
    }
  };

  const isMyBrochure = role === 'guide' && guideId === user?.id;

  // 조건 A: 가이드인데 본인 브로셔가 아닌 경우 렌더링 안 함
  if (role === 'guide' && !isMyBrochure) {
    return null;
  }

  const formElements = (
    <div className="flex flex-col gap-6">
      {/* 1. 모드 선택 탭 */}
      <div className="flex bg-gray-100 p-1 rounded-xl">
        {onlineAvailable && (
          <button
            onClick={() => setMode('online')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${
              mode === 'online' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            온라인 진행
          </button>
        )}
        {offlineAvailable && (
          <button
            onClick={() => setMode('offline')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${
              mode === 'offline' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            오프라인 미팅
          </button>
        )}
      </div>

      {/* 2. 날짜 선택 */}
      <div className="flex flex-col gap-2 relative" ref={calendarRef}>
        <label className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-gray-500" />
          일정 선택
        </label>
        <div 
          onClick={handleCalendarToggle}
          className="border border-gray-200 rounded-xl overflow-hidden cursor-pointer bg-white w-full p-3 text-sm text-center"
        >
          {startDate ? (
            <span className="text-gray-900">
              {formatDate(startDate)} - {endDate ? formatDate(endDate) : ''}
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

      {/* 3. 인원 선택 */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <Users className="w-4 h-4 text-gray-500" />
          인원 선택
        </label>
        <div className="flex items-center justify-between p-3 border border-gray-200 rounded-xl bg-white">
          <span className="text-sm font-medium text-gray-700">게스트 수</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setGuests(Math.max(1, guests - 1))}
              disabled={guests <= 1}
              className="p-1 rounded-full border border-gray-200 text-gray-500 disabled:opacity-50 disabled:bg-gray-50 hover:bg-gray-50"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-4 text-center font-bold text-gray-900">{guests}</span>
            <button
              onClick={() => setGuests(guests + 1)}
              className="p-1 rounded-full border border-gray-200 text-gray-500 hover:bg-gray-50"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="pt-2">
        <button
          onClick={handleChatClick}
          className="w-full py-4 bg-[#F5A623] hover:bg-[#E08C10] text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
        >
          <MessageCircle className="w-5 h-5" />
          채팅으로 문의하기
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* =========================================
          1. 데스크탑 CTA 위젯 (lg: 1024px~)
      ========================================= */}
      <div className="hidden lg:block lg:w-[35%] relative z-40">
        <div className="sticky top-[140px] bg-white border border-gray-200 rounded-2xl shadow-[0_6px_16px_rgba(0,0,0,0.08)] p-6">
          {!isMyBrochure && (
            <div className="mb-6">
              <div className="flex items-end gap-2 mb-1">
                <span className="text-2xl font-black text-gray-900">
                  ₩{currentPrice?.toLocaleString()}
                </span>
                <span className="text-gray-500 mb-1 font-medium">/ 1일</span>
              </div>
              {responseHoursNote && (
                <div className="inline-block px-2 py-1 mb-2 bg-[#FFF4E0] text-[#F5A623] text-xs font-bold rounded-md">
                  🕙 {responseHoursNote}
                </div>
              )}
              <p className="text-[11px] text-gray-400 mt-1 leading-tight">
                결제 금액은 가이드 서비스 요금이며, 식사·입장료·교통비 등은 별도로 현장에서 직접 결제하셔야 합니다
              </p>
              <p className="text-[11px] text-gray-400 mt-1 leading-tight">
                대리구매·대금 대납·대리실행(심부름·줄서기 대행 등)은 서비스 범위가 아니며, 플랫폼은 관여하지 않습니다.
              </p>
            </div>
          )}
          
          {isMyBrochure ? (
            <button
              onClick={() => navigate(`/guide/brochures/${brochureId}/edit`)}
              className="w-full py-4 bg-white border-2 border-[#F5A623] text-[#F5A623] hover:bg-gray-50 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              수정하기
            </button>
          ) : (
            formElements
          )}

          {!isMyBrochure && (
            <div className="mt-4 text-center text-xs text-gray-500 font-medium">
              가이드와 일정을 확정한 후 결제가 진행됩니다.
            </div>
          )}
        </div>
      </div>

      {/* =========================================
          2. 모바일 하단 플로팅 바 (~1024px)
      ========================================= */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40 flex items-center justify-between pb-safe shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        {isMyBrochure ? (
          <div className="w-full">
            <button 
              onClick={() => navigate(`/guide/brochures/${brochureId}/edit`)}
              className="w-full px-6 py-3.5 bg-white border-2 border-[#F5A623] text-[#F5A623] font-bold rounded-xl shadow-sm transition-colors"
            >
              수정하기
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col max-w-[65%]">
              <div className="text-lg font-black text-gray-900 mb-0.5">
                ₩{currentPrice?.toLocaleString()} 
                <span className="text-sm text-gray-500 font-medium ml-1">/ 1일</span>
              </div>
              {responseHoursNote && (
                <div className="inline-block w-fit px-1.5 py-0.5 mb-1 bg-[#FFF4E0] text-[#F5A623] text-[10px] font-bold rounded">
                  🕙 {responseHoursNote}
                </div>
              )}
              <p className="text-[9px] text-gray-400 leading-[1.1] break-keep pr-2">
                결제 금액은 가이드 서비스 요금이며, 식사·입장료·교통비 등은 별도로 현장에서 직접 결제하셔야 합니다
              </p>
              <p className="text-[9px] text-gray-400 leading-[1.1] break-keep pr-2 mt-0.5">
                대리구매·대금 대납·대리실행(심부름·줄서기 대행 등)은 서비스 범위가 아니며, 플랫폼은 관여하지 않습니다.
              </p>
            </div>
            <div>
              <button 
                onClick={() => setIsBottomSheetOpen(true)}
                className="px-6 py-3.5 bg-[#F5A623] hover:bg-[#E08C10] text-white font-bold rounded-xl shadow-sm transition-colors"
              >
                일정 선택하기
              </button>
            </div>
          </>
        )}
      </div>

      {/* =========================================
          3. 모바일 바텀시트
      ========================================= */}
      {shouldRender && (
        <div 
          className={`lg:hidden fixed inset-0 z-50 flex flex-col justify-end pointer-events-auto transition-colors duration-300
            ${isAnimating ? 'bg-black/50' : 'bg-transparent'}
          `}
          onClick={() => setIsBottomSheetOpen(false)}
          onTransitionEnd={handleTransitionEnd}
        >
          {/* 바텀시트 컨텐츠 */}
          <div 
            className={`relative bg-white rounded-t-2xl w-full p-6 pb-safe transition-transform duration-300 ease-out
              ${isAnimating ? 'translate-y-0' : 'translate-y-full'}
            `}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold">일정 및 인원 선택</h2>
              <button onClick={() => setIsBottomSheetOpen(false)} className="p-2 -mr-2 text-gray-500 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {formElements}
          </div>
        </div>
      )}
    </>
  );
}
