import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft } from 'lucide-react';
import TripDayStrip from '../../components/features/booking/TripDayStrip';
import DayTimeline from '../../components/features/booking/DayTimeline';
import { useAuthStore } from '../../stores/authStore';
import ReviewWriteSheet from '../../components/features/review/ReviewWriteSheet';
import CompleteBookingModal from '../../components/features/booking/CompleteBookingModal';
import CancelBookingModal from '../../components/features/booking/CancelBookingModal';
import { getTripProgress } from '../../utils/tripProgress';
import { getBookingDetail } from '../../mocks/bookingsData';
import ImageWithFallback from '../../components/common/ImageWithFallback';

export default function BookingDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const { role } = useAuthStore();
  const [selectedDay, setSelectedDay] = useState(1);
  const [isReviewSheetOpen, setIsReviewSheetOpen] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [, setForceRender] = useState(false);

  const booking = getBookingDetail(id);
  const itinerary = booking.itinerary || {};

  // Calculate if the currently selected day is "today"
  // For dummy data, if we want to show 'in_progress', we normally need real dates,
  // but to adhere to the requested logic:
  const progress = getTripProgress(booking.startDate, booking.endDate);
  const isToday = progress.status === 'ongoing' && progress.dayNumber === selectedDay;

  const handleSelectDay = (day) => {
    setSelectedDay(day);
  };

  const handleGoToChat = () => {
    if (booking.chatId) {
      navigate(`/chats/${booking.chatId}`);
    }
  };

  const handleCancelConfirm = (data) => {
    booking.status = 'cancelled';
    setForceRender(prev => !prev);
  };

  const currentItems = itinerary[selectedDay] || [];

  const startDate = new Date(booking.startDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startDayOnly = new Date(booking.startDate);
  startDayOnly.setHours(0, 0, 0, 0);
  const isCancellable = startDayOnly > today;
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
              <ImageWithFallback 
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
            className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-[#F5A623] hover:bg-orange-500 transition-colors mb-2"
          >
            {t('booking.goToChat', '채팅방 바로가기')}
          </button>

          {booking.status === 'confirmed' && (
            <div className="relative group w-full mb-3">
              <button 
                onClick={() => isCancellable && setIsCancelModalOpen(true)}
                disabled={!isCancellable}
                className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isCancellable 
                    ? 'text-red-600 bg-red-50 border border-red-200 hover:bg-red-100' 
                    : 'text-gray-400 bg-gray-50 border border-gray-200 cursor-not-allowed'
                }`}
              >
                예약 취소
              </button>
              {!isCancellable && (
                <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-max bg-gray-800 text-white text-xs py-1.5 px-3 rounded shadow-lg z-20 pointer-events-none">
                  여행 당일에는 취소할 수 없어요
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
                </div>
              )}
            </div>
          )}

          {role === 'guide' && booking.status === 'confirmed' && progress.status === 'past' && (
            <div className="mt-3">
              <button 
                onClick={() => setIsCompleteModalOpen(true)}
                className="w-full py-2.5 rounded-lg text-sm font-semibold text-blue-600 bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-colors"
              >
                예약 완료 처리
              </button>
            </div>
          )}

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

      <CompleteBookingModal 
        isOpen={isCompleteModalOpen} 
        onClose={() => setIsCompleteModalOpen(false)}
        onComplete={() => {
          // 1) MOCK_BOOKINGS 상태 변경 (로컬 객체 갱신)
          booking.status = 'completed';
          setForceRender(prev => !prev); // UI 갱신

          // 2) 리뷰 작성 알림 로그
          console.log('리뷰 작성 알림 발송', { bookingId: booking.id, travelerId: booking.travelerName });

          // 3) 시스템 메시지 추가 (더미 상태 표시용)
          console.log(`채팅방(${booking.chatId}) messages 배열에 추가:`, { contentType: 'system', content: '여행이 종료되었습니다.' });
          
          // chats.status는 변경하지 않음
        }} 
      />

      <CancelBookingModal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        booking={booking}
        role={role}
        onCancelConfirm={handleCancelConfirm}
      />
    </div>
  );
}
