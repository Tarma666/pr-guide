import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft } from 'lucide-react';
import TripDayStrip from '../../components/features/booking/TripDayStrip';
import DayTimeline from '../../components/features/booking/DayTimeline';
import { useAuthStore } from '../../stores/authStore';
import ReviewWriteSheet from '../../components/features/review/ReviewWriteSheet';

const todayObj = new Date();
const yesterdayObj = new Date(todayObj);
yesterdayObj.setDate(yesterdayObj.getDate() - 1);
const tomorrowObj = new Date(todayObj);
tomorrowObj.setDate(tomorrowObj.getDate() + 1);

const formatDate = (d) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const formatTime = (d) => {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
};

const minus2h = new Date(todayObj);
minus2h.setHours(minus2h.getHours() - 2);

const plus2h = new Date(todayObj);
plus2h.setHours(plus2h.getHours() + 2);

const dummyBookings = {
  1: {
    id: 1,
    chatId: 10,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '서울 강남 현지인 투어',
    guideName: 'Tarma',
    travelerName: '김여행',
    mode: 'online',
    status: 'confirmed',
    startDate: '2025-08-01',
    endDate: '2025-08-03',
    price: 45000,
  },
  999: {
    id: 999,
    chatId: 9990,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '검증용 투어',
    guideName: 'Tarma',
    travelerName: '김여행',
    mode: 'offline',
    status: 'confirmed',
    startDate: formatDate(yesterdayObj),
    endDate: formatDate(tomorrowObj),
    price: 45000,
    brochureReviewStatus: 'none',
    guideReviewStatus: 'none',
  },
  101: {
    id: 101,
    chatId: 1010,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '과거 완료된 투어',
    guideName: 'Tarma',
    travelerName: '김여행',
    mode: 'offline',
    status: 'completed',
    startDate: '2024-05-01',
    endDate: '2024-05-03',
    price: 45000,
    brochureReviewStatus: 'none',
    guideReviewStatus: 'none',
  },
  998: {
    id: 998,
    chatId: 9980,
    brochureThumbnail: 'https://images.unsplash.com/photo-1596700673412-2c0f20d6f2fb?auto=format&fit=crop&q=80&w=800',
    brochureTitle: '부산 해운대 맛집 투어',
    guideName: 'Mia',
    travelerName: '김여행',
    mode: 'offline',
    status: 'completed',
    startDate: '2025-06-01',
    endDate: '2025-06-02',
    price: 40000,
    brochureReviewStatus: 'expired',
    guideReviewStatus: 'none',
  }
};

const dummyItineraries = {
  1: {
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
  },
  999: {
    1: [{ time: '10:00', title: '어제 일정' }],
    2: [
      { time: formatTime(minus2h), title: '완료 확인용 항목' },
      { time: formatTime(todayObj), title: '진행중 확인용 항목' },
      { time: formatTime(plus2h), title: '예정 확인용 항목' },
    ],
    3: [{ time: '10:00', title: '내일 일정' }]
  },
  101: {
    1: [{ time: '10:00', title: '완료된 일정' }],
    2: [{ time: '10:00', title: '완료된 일정' }],
    3: [{ time: '10:00', title: '완료된 일정' }]
  },
  998: {
    1: [{ time: '10:00', title: '부산 일정 1' }],
    2: [{ time: '10:00', title: '부산 일정 2' }]
  }
};

export default function BookingDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const { role } = useAuthStore();
  const [selectedDay, setSelectedDay] = useState(1);
  const [isReviewSheetOpen, setIsReviewSheetOpen] = useState(false);

  const booking = dummyBookings[id] || dummyBookings[1];
  const itinerary = dummyItineraries[id] || dummyItineraries[1];

  // Calculate if the currently selected day is "today"
  // For dummy data, if we want to show 'in_progress', we normally need real dates,
  // but to adhere to the requested logic:
  const startDate = new Date(booking.startDate);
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
    console.log('navigate to chat:', booking.chatId);
  };

  const currentItems = itinerary[selectedDay] || [];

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
              {booking.brochureTitle}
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
                src={booking.brochureThumbnail} 
                alt="brochure thumbnail" 
                className="w-12 h-12 rounded-full mr-3 object-cover" 
              />
              <div>
                <h2 className="text-base font-semibold text-gray-900">{booking.brochureTitle}</h2>
                <div className="flex items-center text-sm text-gray-500 mt-0.5">
                  <span>{role === 'guide' ? booking.travelerName : booking.guideName}</span>
                  <span className="mx-1.5">•</span>
                  <span className="capitalize">{booking.mode}</span>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {booking.startDate} ~ {booking.endDate}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end ml-2">
              <span className={`px-2 py-1 rounded text-xs font-medium 
                ${booking.status === 'confirmed' ? 'bg-blue-50 text-blue-600' : 
                  booking.status === 'pending' ? 'bg-orange-50 text-orange-600' :
                  'bg-gray-100 text-gray-600'}`}>
                {t(`booking.status.${booking.status}`, booking.status)}
              </span>
            </div>
          </div>

          {role === 'guide' && booking.price && (
            <div className="flex justify-end mb-4">
              <span className="text-sm font-bold text-gray-900">
                ₩{booking.price.toLocaleString()}
              </span>
            </div>
          )}
          <button 
            onClick={handleGoToChat}
            className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-[#F5A623] hover:bg-orange-500 transition-colors"
          >
            {t('booking.goToChat', '채팅방 바로가기')}
          </button>

          {role === 'traveler' && booking.status === 'completed' && (
            <div className="mt-3">
              {(booking.brochureReviewStatus === 'done' && booking.guideReviewStatus === 'done') ? (
                <button 
                  onClick={() => setIsReviewSheetOpen(true)}
                  className="w-full py-2.5 rounded-lg text-sm font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  작성한 리뷰 보기
                </button>
              ) : (
                <button 
                  onClick={() => setIsReviewSheetOpen(true)}
                  className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-gray-900 hover:bg-gray-800 transition-colors"
                >
                  리뷰 작성하기
                </button>
              )}
            </div>
          )}
        </div>

        {/* 2. 날짜 캘린더 스트립 */}
        <TripDayStrip 
          startDate={booking.startDate}
          endDate={booking.endDate}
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
          bookingStatus={booking.status}
        />
      </div>

      <ReviewWriteSheet 
        isOpen={isReviewSheetOpen}
        onClose={() => setIsReviewSheetOpen(false)}
        bookingId={booking.id}
        brochureTitle={booking.brochureTitle}
        brochureReviewStatus={booking.brochureReviewStatus || 'none'}
        guideReviewStatus={booking.guideReviewStatus || 'none'}
        onSubmit={(data) => console.log('Sheet Submit:', data)}
        initialTab={booking.brochureReviewStatus === 'none' ? 'brochure' : (booking.guideReviewStatus === 'none' ? 'guide' : 'brochure')}
      />
    </div>
  );
}
