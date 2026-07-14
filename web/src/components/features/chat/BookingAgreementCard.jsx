import React, { useState } from 'react';
import ItinerarySummarySheet from './ItinerarySummarySheet';
import PaymentSheet from './PaymentSheet';
import { useAuthStore } from '../../../stores/authStore';
import { useUiStore } from '../../../stores/uiStore';

export default function BookingAgreementCard({
  mode = 'online',
  startDate,
  endDate,
  partySize = 1,
  price = 0,
  request = null,
  status = 'proposed',
  isSender = false,
  brochureTitle,
  itinerary,
  onAccept,
  onReject,
  onPaymentComplete,
}) {
  const [isItinerarySheetOpen, setIsItinerarySheetOpen] = useState(false);
  const [isPaymentSheetOpen, setIsPaymentSheetOpen] = useState(false);
  const hasItinerary = itinerary && Object.keys(itinerary).length > 0;
  const formatDates = (start, end) => {
    if (!start) return '';
    const d1 = new Date(start);
    const d2 = end ? new Date(end) : d1;
    
    const year = d1.getFullYear();
    const m1 = String(d1.getMonth() + 1).padStart(2, '0');
    const day1 = String(d1.getDate()).padStart(2, '0');
    const m2 = String(d2.getMonth() + 1).padStart(2, '0');
    const day2 = String(d2.getDate()).padStart(2, '0');
    
    if (d1.getTime() === d2.getTime()) {
      return `${year}.${m1}.${day1}`;
    }
    return `${year}.${m1}.${day1} ~ ${m2}.${day2}`;
  };

  const { user, isPhoneVerified } = useAuthStore();
  const { openModal } = useUiStore();

  const handleAccept = () => {
    const executeAccept = () => {
      console.log('Accepted booking agreement:', { startDate, endDate, mode });
      if (onAccept) onAccept(); // Set status to pending_payment
      setIsPaymentSheetOpen(true);
    };

    if (user && !isPhoneVerified) {
      openModal('phoneVerification', { onVerified: executeAccept });
    } else {
      executeAccept();
    }
  };

  const handleReject = () => {
    console.log('Rejected booking:', { startDate, endDate, mode });
    if (onReject) onReject();
  };

  const isConfirmed = status === 'accepted' || status === 'confirmed';
  const isRejected = status === 'rejected';
  const isPending = status === 'proposed';
  const isPendingPayment = status === 'pending_payment';

  return (
    <div 
      className={`w-full max-w-[320px] bg-white rounded-xl shadow-sm border p-4 transition-all ${
        isConfirmed ? 'border-green-500' :
        isPendingPayment ? 'border-[#F5A623]' :
        isRejected ? 'opacity-60 bg-gray-50 border-gray-200 grayscale' :
        'border-gray-200'
      }`}
    >
      {/* Status Header */}
      {isConfirmed && (
        <div className="flex items-center text-sm font-semibold text-green-600 mb-3">
          <span className="mr-1.5">✅</span> 일정이 확정되었습니다
        </div>
      )}
      {isRejected && (
        <div className="flex items-center text-sm font-semibold text-gray-400 mb-3">
          <span className="mr-1.5">❌</span> 일정이 거절되었습니다
        </div>
      )}
      {isPendingPayment && isSender && (
        <div className="flex items-center text-sm font-semibold text-[#F5A623] mb-3">
          <span className="mr-1.5">⏳</span> 여행자 결제 대기중
        </div>
      )}

      {/* Title */}
      <h3 className="flex items-center text-base font-bold text-gray-900 mb-4">
        <span className="mr-1.5 text-lg">📋</span> 일정 제안
      </h3>

      {/* Details */}
      <div className="space-y-2 text-sm">
        <div className="flex items-start justify-between">
          <span className="text-gray-500 shrink-0 mt-0.5">일정</span>
          <span className="font-medium text-gray-900 text-right">
            {formatDates(startDate, endDate)}
            <span className="mx-1.5 text-gray-300">·</span>
            <span className={mode === 'online' ? 'text-blue-600' : 'text-purple-600'}>
              {mode === 'online' ? '온라인' : '오프라인'}
            </span>
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-500">인원</span>
          <span className="font-medium text-gray-900">{partySize}명</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-500">예상 금액</span>
          <span className="font-bold text-gray-900">₩{price.toLocaleString('ko-KR')}</span>
        </div>
        {request && (
          <div className="pt-2">
            <span className="block text-xs text-gray-500 mb-1.5">요청사항</span>
            <p className="p-2.5 text-xs text-gray-700 bg-gray-50 border border-gray-100 rounded-lg whitespace-pre-wrap">
              {request}
            </p>
          </div>
        )}
        
        {hasItinerary && (
          <div className="pt-2 text-center">
            <button
              onClick={() => setIsItinerarySheetOpen(true)}
              className="text-sm text-[#F5A623] font-medium hover:underline focus:outline-none"
            >
              일정 보기
            </button>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {isPending && (
        <div className="pt-4 mt-3 border-t border-gray-100">
          {!isSender ? (
            <div className="flex items-center space-x-2">
              <button 
                onClick={handleReject} 
                className="flex-1 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                거절
              </button>
              <button 
                onClick={handleAccept} 
                className="flex-1 py-2 text-sm font-medium text-white bg-[#F5A623] border border-[#F5A623] rounded-lg hover:bg-[#E08C10] hover:border-[#E08C10] transition-colors"
              >
                수락
              </button>
            </div>
          ) : (
            <div className="py-2 text-sm text-center text-gray-400">
              상대방 응답 대기 중...
            </div>
          )}
        </div>
      )}

      {isPendingPayment && !isSender && (
        <div className="pt-4 mt-3 border-t border-gray-100">
          <button 
            onClick={() => setIsPaymentSheetOpen(true)} 
            className="w-full py-2 text-sm font-medium text-white bg-[#F5A623] border border-[#F5A623] rounded-lg hover:bg-[#E08C10] hover:border-[#E08C10] transition-colors"
          >
            결제하기
          </button>
        </div>
      )}

      <ItinerarySummarySheet
        isOpen={isItinerarySheetOpen}
        onClose={() => setIsItinerarySheetOpen(false)}
        title={brochureTitle}
        itinerary={itinerary}
      />

      <PaymentSheet
        isOpen={isPaymentSheetOpen}
        onClose={() => setIsPaymentSheetOpen(false)}
        onPaymentComplete={onPaymentComplete}
        brochureTitle={brochureTitle}
        startDate={startDate}
        endDate={endDate}
        partySize={partySize}
        price={price}
      />
    </div>
  );
}
