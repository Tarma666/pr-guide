import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import useScrollLock from '../../../hooks/useScrollLock';

export default function PaymentSheet({ 
  isOpen, 
  onClose, 
  onPaymentComplete,
  brochureTitle,
  startDate,
  endDate,
  partySize,
  price
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);

  useScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsAgreed(false);
      requestAnimationFrame(() => requestAnimationFrame(() => setIsAnimating(true)));
    } else {
      setIsAnimating(false);
    }
  }, [isOpen]);

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && !isOpen) setShouldRender(false);
  };

  const handlePayment = () => {
    if (!isAgreed) return;
    
    console.log('결제 처리(mock):', {
      brochureTitle,
      amount: price,
      partySize,
      date: new Date().toISOString()
    });
    
    if (onPaymentComplete) {
      onPaymentComplete();
    }
    onClose();
  };

  const formatDates = (start, end) => {
    if (!start) return '';
    const d1 = new Date(start);
    const d2 = end ? new Date(end) : d1;
    
    const m1 = String(d1.getMonth() + 1).padStart(2, '0');
    const day1 = String(d1.getDate()).padStart(2, '0');
    const m2 = String(d2.getMonth() + 1).padStart(2, '0');
    const day2 = String(d2.getDate()).padStart(2, '0');
    
    if (d1.getTime() === d2.getTime()) {
      return `${m1}.${day1}`;
    }
    return `${m1}.${day1} ~ ${m2}.${day2}`;
  };

  const getDays = (start, end) => {
    if (!start) return 1;
    const d1 = new Date(start);
    const d2 = end ? new Date(end) : d1;
    const diffTime = Math.abs(d2 - d1);
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  if (!shouldRender) return null;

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
          lg:w-full lg:max-w-[400px] lg:rounded-2xl
          transform transition-all duration-300 ease-out
          ${isAnimating ? 'translate-y-0 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:scale-100 opacity-100' : 'translate-y-full lg:-translate-x-1/2 lg:-translate-y-1/2 lg:scale-95 lg:opacity-0 opacity-0'}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h2 className="text-lg font-bold text-gray-900">결제하기</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          <div className="space-y-6">
            
            {/* 1. 예약 정보 */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 mb-3">예약 정보</h3>
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <div className="font-semibold text-gray-900">{brochureTitle}</div>
                <div className="text-sm text-gray-600 flex justify-between">
                  <span>일정</span>
                  <span className="font-medium text-gray-900">{formatDates(startDate, endDate)}</span>
                </div>
                <div className="text-sm text-gray-600 flex justify-between">
                  <span>인원</span>
                  <span className="font-medium text-gray-900">{partySize}명</span>
                </div>
              </div>
            </div>

            {/* 2. 결제 금액 */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 mb-3">결제 금액</h3>
              <div className="flex justify-between items-end border-b border-gray-100 pb-3">
                <span className="text-gray-600">총 결제 금액</span>
                <span className="text-2xl font-bold text-[#F5A623]">
                  ₩{price?.toLocaleString('ko-KR')}
                </span>
              </div>
            </div>

            {/* 3. 취소 환불 안내 */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 mb-3">취소 및 환불 안내</h3>
              <div className="bg-[#FFF4E0] text-[#B86E0A] rounded-xl p-4 text-sm space-y-2">
                <div className="flex justify-between">
                  <span>여행 시작 3일 초과 전 취소:</span>
                  <span className="font-bold">100% 환불</span>
                </div>
                <div className="flex justify-between">
                  <span>여행 시작 1~3일 전 취소:</span>
                  <span className="font-bold">50% 환불</span>
                </div>
                <div className="flex justify-between">
                  <span>여행 시작 당일 취소:</span>
                  <span className="font-bold">환불 불가</span>
                </div>
                <div className="pt-2 mt-2 border-t border-[#F5A623]/20 text-xs">
                  * 가이드 사정으로 취소되는 경우는 위와 무관하게 100% 환불됩니다.
                </div>
              </div>
            </div>

            {/* 4. 유의사항 */}
            <div>
              <div className="bg-gray-50 text-gray-500 rounded-xl p-4 text-xs leading-relaxed border border-gray-100">
                이 금액은 여행 전체 기간({getDays(startDate, endDate)}일) 동안의 가이드 서비스 요금입니다. <br />
                식사·입장료·교통비 등은 포함되지 않으며, 현장에서 직접 결제하셔야 합니다.
              </div>
            </div>

          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-gray-100 bg-white rounded-b-2xl">
          <label className="flex items-center space-x-3 mb-4 cursor-pointer">
            <div className={`
              w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors
              ${isAgreed ? 'bg-[#F5A623] border-[#F5A623]' : 'bg-white border-gray-300'}
            `}>
              {isAgreed && <Check className="w-3.5 h-3.5 text-white" />}
            </div>
            <span className="text-sm text-gray-700">
              위의 예약 정보 및 취소 환불 규정을 확인하였으며, 결제에 동의합니다. <span className="text-[#F5A623]">*</span>
            </span>
            <input 
              type="checkbox" 
              className="hidden" 
              checked={isAgreed}
              onChange={(e) => setIsAgreed(e.target.checked)}
            />
          </label>

          <button 
            onClick={handlePayment}
            disabled={!isAgreed}
            className={`w-full py-3.5 rounded-xl font-bold text-[15px] transition-colors ${
              isAgreed 
                ? 'bg-[#F5A623] text-white hover:bg-[#E08C10]' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            결제하기
          </button>
        </div>
      </div>
    </>
  );
}
