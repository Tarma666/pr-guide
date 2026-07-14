import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import useScrollLock from '../../../hooks/useScrollLock';
import { calculateRefund } from '../../../constants/cancellationPolicy';

export default function CancelBookingModal({ isOpen, onClose, booking, role, onCancelConfirm }) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');

  useScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setReason('');
      setCustomReason('');
      requestAnimationFrame(() => requestAnimationFrame(() => setIsAnimating(true)));
    } else {
      setIsAnimating(false);
    }
  }, [isOpen]);

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && !isOpen) setShouldRender(false);
  };

  if (!shouldRender || !booking) return null;

  const todayStr = new Date().toISOString().split('T')[0];
  const { refundPercent, refundAmount } = calculateRefund(
    booking.startDate,
    todayStr,
    booking.price || 0,
    role
  );

  const travelerReasons = [
    '일정이 변경됐어요',
    '다른 가이드와 예약했어요',
    '개인 사정으로 여행이 취소됐어요',
    '기타'
  ];
  const guideReasons = [
    '개인 사정으로 진행이 어려워요',
    '중복 예약이 확인됐어요',
    '여행자와 연락이 되지 않아요',
    '기타'
  ];
  const reasons = role === 'traveler' ? travelerReasons : guideReasons;

  const handleConfirm = () => {
    if (!reason || (reason === '기타' && !customReason.trim())) return;

    const finalReason = reason === '기타' ? customReason : reason;

    console.log('예약 취소 액션 실행:', {
      action1: "bookings.status: 'confirmed' -> 'cancelled'",
      action2: `cancelled_by: '${role}', cancellation_reason: '${finalReason}', refund_amount: ${refundAmount}, refund_percentage: ${refundPercent} 저장`,
      action3: role === 'traveler' ? "users.cancellation_count +1" : "해당 없음",
      action4: "chats.status: 'booked' -> 'inquiring'",
      action5: `채팅창 시스템 메시지: "예약이 취소되었습니다 (환불 예정액: ₩${refundAmount.toLocaleString()}, ${refundPercent}%)"`
    });

    if (onCancelConfirm) {
      onCancelConfirm({
        cancelled_by: role,
        cancellation_reason: finalReason,
        refund_amount: refundAmount,
        refund_percentage: refundPercent
      });
    }
    onClose();
  };

  const isFormValid = reason && (reason !== '기타' || customReason.trim().length > 0);

  return (
    <>
      <div 
        className={`fixed inset-0 z-[80] transition-colors duration-300 pointer-events-auto
          ${isAnimating ? 'bg-black/40 lg:bg-black/50' : 'bg-transparent'}
        `}
        onClick={onClose}
        onTransitionEnd={handleTransitionEnd}
      />
      
      <div 
        className={`
          fixed z-[90] bg-white flex flex-col
          inset-x-0 bottom-0 rounded-t-2xl max-h-[90vh]
          lg:inset-auto lg:top-1/2 lg:left-1/2
          lg:w-full lg:max-w-[480px] lg:rounded-2xl
          transform transition-all duration-300 ease-out
          ${isAnimating ? 'translate-y-0 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:scale-100 opacity-100' : 'translate-y-full lg:-translate-x-1/2 lg:-translate-y-1/2 lg:scale-95 lg:opacity-0 opacity-0'}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h2 className="text-lg font-bold text-gray-900">예약 취소</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          <div className="space-y-6">
            
            {/* 예약 정보 요약 */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 mb-2">취소할 예약</h3>
              <div className="bg-gray-50 rounded-xl p-4 space-y-1">
                <div className="font-semibold text-gray-900">{booking.brochureTitle}</div>
                <div className="text-sm text-gray-600">
                  {booking.startDate.replace(/-/g, '.')} ~ {booking.endDate.replace(/-/g, '.')}
                </div>
              </div>
            </div>

            {/* 환불 정보 */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 mb-2">환불 안내</h3>
              <div className="bg-[#FFF4E0] border border-[#F5A623]/20 rounded-xl p-4">
                {role === 'guide' ? (
                  <p className="text-sm font-medium text-[#B86E0A]">
                    가이드 사정으로 인한 취소는 전액 환불됩니다
                  </p>
                ) : (
                  <div className="flex justify-between items-center text-[#B86E0A]">
                    <span className="text-sm">환불 예정액 ({refundPercent}%)</span>
                    <span className="text-lg font-bold">₩{refundAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="text-xs text-[#B86E0A]/70 mt-2">
                  * 결제 금액: ₩{booking.price?.toLocaleString()}
                </div>
              </div>
            </div>

            {/* 취소 사유 선택 */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 mb-3">취소 사유</h3>
              <div className="space-y-3">
                {reasons.map((r, idx) => (
                  <label key={idx} className="flex items-start cursor-pointer">
                    <input 
                      type="radio" 
                      name="cancel_reason" 
                      value={r}
                      checked={reason === r}
                      onChange={(e) => setReason(e.target.value)}
                      className="mt-1 mr-3 w-4 h-4 text-[#F5A623] border-gray-300 focus:ring-[#F5A623]"
                    />
                    <span className={`text-sm ${reason === r ? 'text-gray-900 font-medium' : 'text-gray-600'}`}>
                      {r}
                    </span>
                  </label>
                ))}
                
                {reason === '기타' && (
                  <div className="pl-7 mt-2">
                    <textarea 
                      value={customReason}
                      onChange={(e) => setCustomReason(e.target.value)}
                      placeholder="상세 사유를 입력해주세요"
                      className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] resize-none h-20"
                    />
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100 bg-white rounded-b-2xl">
          <button 
            onClick={handleConfirm}
            disabled={!isFormValid}
            className={`w-full py-3.5 rounded-xl font-bold text-[15px] transition-colors ${
              isFormValid 
                ? 'bg-red-500 text-white hover:bg-red-600' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            예약 취소하기
          </button>
        </div>
      </div>
    </>
  );
}
