import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronDown } from 'lucide-react';
import { useUiStore } from '../../../stores/uiStore';
import { useAuthStore } from '../../../stores/authStore';
import useScrollLock from '../../../hooks/useScrollLock';

const COUNTRY_CODES = [
  { code: '+82', label: '대한민국 (+82)' },
  { code: '+81', label: '일본 (+81)' },
  { code: '+84', label: '베트남 (+84)' },
  { code: '+66', label: '태국 (+66)' },
];

export default function PhoneVerificationModal() {
  const { modal, closeModal } = useUiStore();
  const { setPhoneVerified } = useAuthStore();
  
  const isOpen = modal.isOpen && modal.type === 'phoneVerification';
  
  // 애니메이션 상태 관리
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  useScrollLock(isOpen);

  const [step, setStep] = useState(1); // 1: 번호 입력, 2: 인증번호 입력
  const [countryCode, setCountryCode] = useState('+82');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verifyCode, setVerifyCode] = useState('');

  // modal 열림/닫힘 및 데이터 변경 시 초기화
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setStep(1);
      setCountryCode('+82');
      setPhoneNumber('');
      setVerifyCode('');
      
      // 애니메이션 트리거
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(true);
        });
      });
    } else {
      setIsAnimating(false);
    }
  }, [isOpen]);

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && !isOpen) {
      setShouldRender(false);
    }
  };

  if (!shouldRender) return null;

  const handleClose = () => {
    closeModal();
  };

  const handleRequestCode = () => {
    if (!phoneNumber) return;
    const fullNumber = `${countryCode} ${phoneNumber}`;
    console.log('SMS 발송(mock):', fullNumber);
    setStep(2);
  };

  const handleResend = () => {
    const fullNumber = `${countryCode} ${phoneNumber}`;
    console.log('인증번호 재전송(mock):', fullNumber);
  };

  const handleVerify = () => {
    if (verifyCode.length !== 6) return;
    
    // 임의의 6자리 모두 통과 (mock)
    setPhoneVerified(true);
    closeModal();
    
    if (modal.data?.onVerified) {
      modal.data.onVerified();
    }
  };

  return createPortal(
    <div 
      className={`fixed inset-0 z-[100] flex justify-center items-end lg:items-center transition-colors duration-300 pointer-events-auto
        ${isAnimating ? 'bg-black/50' : 'bg-transparent'}
      `}
      onClick={(e) => {
        if (window.innerWidth >= 1024) {
          handleClose();
        }
      }}
      onTransitionEnd={handleTransitionEnd}
    >
      {/* 모달 박스 */}
      <div 
        className={`relative flex flex-col bg-white w-full h-[85vh] lg:h-auto lg:max-h-[90vh] lg:w-full lg:max-w-[400px] rounded-t-2xl lg:rounded-2xl shadow-xl transition-all duration-300 ease-out overflow-y-auto lg:overflow-hidden
          ${isAnimating ? 'translate-y-0 opacity-100 lg:scale-100' : 'translate-y-full lg:translate-y-0 opacity-0 lg:scale-95'}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 모바일 핸들바 */}
        <div className="flex justify-center pt-3 pb-1 lg:hidden shrink-0">
          <div className="w-10 h-1 bg-gray-300 rounded-full"></div>
        </div>

        {/* 헤더 영역 (X 버튼) */}
        <div className="flex justify-between items-center px-4 lg:px-6 py-2 lg:py-4 shrink-0 border-b border-transparent lg:border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 lg:hidden">휴대폰 인증</h2>
          <div className="hidden lg:block flex-1"></div>
          <button 
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-800" />
          </button>
        </div>

        {/* 본문 영역 */}
        <div className="flex-1 px-6 pb-8 lg:px-8 flex flex-col pt-8">
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2 hidden lg:block">
            휴대폰 번호를 인증해주세요
          </h1>
          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            안전한 예약을 위해 필요해요. 인증한 번호는 예약이 확정된 기간에만 상대방에게 표시되고, 여행이 끝나면 자동으로 사라져요.
          </p>

          {step === 1 ? (
            <div className="flex flex-col gap-4 flex-1">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">국가 코드</label>
                <div className="relative">
                  <select 
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 pr-10 text-gray-800 focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623]"
                  >
                    {COUNTRY_CODES.map(c => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">휴대폰 번호</label>
                <input 
                  type="tel"
                  placeholder="010-0000-0000"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] transition-all text-gray-800 placeholder-gray-400"
                />
              </div>
              
              <div className="mt-auto pt-6 lg:mt-6 lg:pt-0">
                <button 
                  onClick={handleRequestCode}
                  disabled={!phoneNumber}
                  className="w-full bg-[#F5A623] hover:bg-[#E08C10] disabled:bg-gray-300 text-white font-bold py-3.5 rounded-xl transition-colors"
                >
                  인증번호 받기
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 flex-1">
              <div className="bg-gray-50 rounded-xl px-4 py-3 flex justify-between items-center border border-gray-200">
                <span className="text-gray-800 font-medium tracking-wide">
                  {countryCode} {phoneNumber}
                </span>
                <button 
                  onClick={() => setStep(1)}
                  className="text-sm text-[#F5A623] font-medium hover:underline"
                >
                  변경
                </button>
              </div>

              <div className="flex flex-col gap-1.5 mt-2">
                <div className="flex justify-between items-end">
                  <label className="text-sm font-medium text-gray-700">인증번호</label>
                  <button 
                    onClick={handleResend}
                    className="text-xs text-gray-500 hover:text-gray-800 underline"
                  >
                    재전송
                  </button>
                </div>
                <input 
                  type="text"
                  placeholder="6자리 숫자 입력"
                  maxLength={6}
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] transition-all text-gray-800 placeholder-gray-400 tracking-widest"
                />
              </div>

              <div className="mt-auto pt-6 lg:mt-6 lg:pt-0">
                <button 
                  onClick={handleVerify}
                  disabled={verifyCode.length !== 6}
                  className="w-full bg-[#F5A623] hover:bg-[#E08C10] disabled:bg-gray-300 text-white font-bold py-3.5 rounded-xl transition-colors"
                >
                  확인
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
