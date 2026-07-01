import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft } from 'lucide-react';
import TripDayStrip from '../../components/features/booking/TripDayStrip';
import DayTimeline from '../../components/features/booking/DayTimeline';

const dummyBooking = {
  id: 1,
  brochureThumbnail: 'https://via.placeholder.com/48',
  brochureTitle: '서울 강남 현지인 투어',
  guideName: 'Tarma',
  mode: 'online',
  status: 'confirmed',
  startDate: '2025-08-01',
  endDate: '2025-08-03',
};

const dummyItinerary = {
  1: [
    { time: '09:00', title: '압구정 갤러리아 오픈런 대기' },
    { time: '11:00', title: '가로수길' },
    { time: '13:00', title: '점심 식사 — OO식당' },
  ],
  2: [
    { time: '10:00', title: '북촌 한옥마을' },
    { time: '14:00', title: '인사동 거리 투어' },
  ],
  3: [
    { time: '09:30', title: '남산타워' },
    { time: '12:00', title: '명동 쇼핑' },
  ],
};

export default function BookingDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedDay, setSelectedDay] = useState(1);

  // Calculate if the currently selected day is "today"
  // For dummy data, if we want to show 'in_progress', we normally need real dates,
  // but to adhere to the requested logic:
  const startDate = new Date(dummyBooking.startDate);
  const currentDateOfTrip = new Date(startDate);
  currentDateOfTrip.setDate(currentDateOfTrip.getDate() + (selectedDay - 1));

  const today = new Date();
  const isToday = 
    currentDateOfTrip.getFullYear() === today.getFullYear() &&
    currentDateOfTrip.getMonth() === today.getMonth() &&
    currentDateOfTrip.getDate() === today.getDate();

  const handleSelectDay = (day) => {
    setSelectedDay(day);
  };

  const handleGoToChat = () => {
    console.log('채팅방으로 이동');
  };

  const currentItems = dummyItinerary[selectedDay] || [];

  const selectedDateObj = new Date(startDate);
  selectedDateObj.setDate(selectedDateObj.getDate() + (selectedDay - 1));
  const selectedDateLabel = String(selectedDateObj.getMonth() + 1).padStart(2, '0') + '/' + String(selectedDateObj.getDate()).padStart(2, '0');

  return (
    <div className="flex flex-col lg:flex-row h-full bg-white w-full max-w-md lg:max-w-5xl mx-auto">
      {/* 커스텀 헤더 (모바일 전용) */}
      <div className="lg:hidden flex-shrink-0 flex flex-col bg-white border-b border-gray-200 z-10 w-full">
        <div className="flex items-center justify-between px-4 h-14 w-full">
          <button onClick={() => navigate('/bookings')} className="p-2 -ml-2 text-gray-900">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex flex-col items-center flex-1 mx-4">
            <span className="text-[15px] font-semibold text-gray-900 truncate">
              {dummyBooking.brochureTitle}
            </span>
          </div>
          <div className="w-10"></div> {/* 우측 여백 맞춤 */}
        </div>
      </div>

      {/* 좌측 사이드바 (PC: 고정 2컬럼 좌측 영역 / 모바일: 상단 영역) */}
      <div className="lg:w-80 lg:shrink-0 lg:border-r lg:border-gray-100 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        {/* 1. 브로셔 요약 정보 영역 */}
        <div className="p-4 bg-white lg:border-b-0 border-b border-gray-100">
          <div className="flex justify-between items-start mb-4">
            <div className="flex flex-1">
              <img 
                src={dummyBooking.brochureThumbnail} 
                alt="brochure thumbnail" 
                className="w-12 h-12 rounded-full mr-3 object-cover" 
              />
              <div>
                <h2 className="text-base font-semibold text-gray-900">{dummyBooking.brochureTitle}</h2>
                <div className="flex items-center text-sm text-gray-500 mt-0.5">
                  <span>{dummyBooking.guideName}</span>
                  <span className="mx-1.5">•</span>
                  <span className="capitalize">{dummyBooking.mode}</span>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {dummyBooking.startDate} ~ {dummyBooking.endDate}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end ml-2">
              <span className={`px-2 py-1 rounded text-xs font-medium 
                ${dummyBooking.status === 'confirmed' ? 'bg-blue-50 text-blue-600' : 
                  dummyBooking.status === 'pending' ? 'bg-orange-50 text-orange-600' :
                  'bg-gray-100 text-gray-600'}`}>
                {t(`booking.status.${dummyBooking.status}`, dummyBooking.status)}
              </span>
            </div>
          </div>
          <button 
            onClick={handleGoToChat}
            className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-[#F5A623] hover:bg-orange-500 transition-colors"
          >
            {t('booking.goToChat', '채팅방 바로가기')}
          </button>
        </div>

        {/* 2. 날짜 캘린더 스트립 */}
        <TripDayStrip 
          startDate={dummyBooking.startDate}
          endDate={dummyBooking.endDate}
          selectedDay={selectedDay}
          onSelectDay={handleSelectDay}
        />
      </div>

      {/* 우측 메인 영역 (flex-1) */}
      <div className="flex-1 overflow-y-auto lg:p-8">
        <div className="hidden lg:block mb-6 px-4 pt-4 lg:pt-0">
          <h3 className="text-2xl font-bold text-gray-900">
            Day {selectedDay} <span className="mx-2 text-gray-300">·</span> {selectedDateLabel}
          </h3>
        </div>

        {/* 3. 선택된 Day의 타임라인 */}
        <DayTimeline 
          items={currentItems}
          isToday={isToday}
          bookingStatus={dummyBooking.status}
        />
      </div>
    </div>
  );
}
