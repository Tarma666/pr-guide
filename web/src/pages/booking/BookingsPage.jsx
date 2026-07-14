import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useBookingStore } from '../../stores/bookingStore';
import { useAuthStore } from '../../stores/authStore';
import { getTripProgress } from '../../utils/tripProgress';
import { getBookingsList } from '../../mocks/bookingsData';
import ImageWithFallback from '../../components/common/ImageWithFallback';

const TABS = [
  { id: 'all', label: '전체' },
  { id: 'pending', label: '대기중' },
  { id: 'confirmed', label: '확정' },
  { id: 'completed', label: '완료' },
  { id: 'cancelled', label: '취소' },
];

const MODE_CONFIG = {
  online: '온라인',
  offline: '오프라인',
};

export default function BookingsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { bookingList, setBookingList } = useBookingStore();
  const { role } = useAuthStore();
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    // 실제로는 API 호출해서 가져옴 (목록 엔드포인트)
    setBookingList(getBookingsList());
  }, [setBookingList, role]);

  const filteredBookings = bookingList.filter(
    (booking) => activeTab === 'all' || booking.status === activeTab
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">대기중</span>;
      case 'pending_payment':
        return <span className="px-2 py-1 text-xs font-medium text-[#F5A623] bg-[#FFF4E0] rounded-full">{role === 'guide' ? '여행자 결제 대기중' : '결제 대기중'}</span>;
      case 'confirmed':
        return <span className="px-2 py-1 text-xs font-medium text-white bg-[#F5A623] rounded-full">확정</span>;
      case 'completed':
        return <span className="px-2 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-full">완료</span>;
      case 'cancelled':
        return <span className="px-2 py-1 text-xs font-medium text-red-600 bg-red-100 rounded-full">취소</span>;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full bg-white w-full mx-auto">
      {/* Header */}
      <div className="flex-shrink-0 bg-white border-b border-gray-200">
        <div className="px-4 py-4 lg:px-8 max-w-[1440px] mx-auto w-full">
          <h1 className="hidden lg:block text-xl font-bold text-gray-900">나의 브로셔</h1>
        </div>
        
        {/* Tabs */}
        <div className="px-4 lg:px-8 max-w-[1440px] mx-auto w-full">
          <div className="flex space-x-6 overflow-x-auto scrollbar-hide border-b border-transparent">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm font-medium whitespace-nowrap transition-colors relative ${
                  activeTab === tab.id
                    ? 'text-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 rounded-t-full" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 max-w-[1440px] mx-auto w-full">
          {filteredBookings.length > 0 ? (
            filteredBookings.map((booking) => (
              <div 
                key={booking.id}
                onClick={() => navigate(`/bookings/${booking.id}`)}
                className="bg-white border border-gray-100 rounded-2xl lg:rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex flex-row lg:flex-col p-4 lg:p-0 gap-4 lg:gap-0"
              >
                <ImageWithFallback 
                  src={booking.brochureThumbnail} 
                  alt={booking.brochureTitle}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 lg:w-full lg:h-auto lg:aspect-[4/3] lg:rounded-none lg:rounded-t-xl"
                />
                
                <div className="flex-1 min-w-0 flex flex-col justify-center lg:justify-start lg:p-4">
                  <div className="flex items-center space-x-2 mb-1 lg:mb-2">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">
                      {MODE_CONFIG[booking.mode]}
                    </span>
                    <span className="text-xs text-gray-500 truncate">
                      {role === 'guide' ? `${booking.travelerName} 여행자` : `${booking.guideName} 가이드`}
                    </span>
                  </div>
                  
                  <h3 className="text-base font-semibold text-gray-900 truncate mb-1 lg:mb-3">
                    {booking.brochureTitle}
                  </h3>
                  
                  {booking.price && (
                    <p className="text-sm font-bold text-gray-900 mb-1 lg:mb-2">
                      ₩{booking.price.toLocaleString()}
                    </p>
                  )}
                  
                  <div className="flex items-center justify-between mt-auto">
                    <p className="text-xs lg:text-sm text-gray-500">
                      {booking.startDate.replace(/-/g, '.')} ~ {booking.endDate.replace(/-/g, '.')}
                    </p>
                    {/* PC에서만 하단에 위치하는 뱃지 */}
                    <div className="hidden lg:flex shrink-0 ml-2 gap-1">
                      {booking.status === 'confirmed' && getTripProgress(booking.startDate, booking.endDate).status === 'ongoing' && (
                        <span className="px-2 py-1 text-xs font-medium text-white bg-blue-500 rounded-full">
                          Day {getTripProgress(booking.startDate, booking.endDate).dayNumber}/{getTripProgress(booking.startDate, booking.endDate).totalDays} 진행중
                        </span>
                      )}
                      {getStatusBadge(booking.status)}
                    </div>
                  </div>
                </div>
                
                {/* 모바일에서만 우측 중앙에 위치하는 뱃지 */}
                <div className="flex lg:hidden flex-col items-end shrink-0 justify-center gap-1">
                  {booking.status === 'confirmed' && getTripProgress(booking.startDate, booking.endDate).status === 'ongoing' && (
                    <span className="px-2 py-1 text-xs font-medium text-white bg-blue-500 rounded-full">
                      Day {getTripProgress(booking.startDate, booking.endDate).dayNumber}/{getTripProgress(booking.startDate, booking.endDate).totalDays} 진행중
                    </span>
                  )}
                  {getStatusBadge(booking.status)}
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
              <p className="text-sm text-gray-500">
                {role === 'guide' ? '아직 받은 예약이 없어요.' : '아직 브로셔가 없어요.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
