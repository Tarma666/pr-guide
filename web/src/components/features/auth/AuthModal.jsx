import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUiStore } from '../../../stores/uiStore';
import { useAuthStore } from '../../../stores/authStore';
import useScrollLock from '../../../hooks/useScrollLock';

export default function AuthModal() {
  const { t } = useTranslation();
  const { modal, closeModal } = useUiStore();
  const { setUser, setIsLoggedIn, setRole } = useAuthStore();
  
  const isOpen = modal.isOpen && modal.type === 'auth';
  
  // 애니메이션 상태 관리
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  useScrollLock(isOpen);

  // 로컬 폼 상태
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [step, setStep] = useState('email'); // 'email' | 'password'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // modal 열림/닫힘 및 데이터 변경 시 초기화
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setMode(modal.data?.mode || 'login');
      setStep('email');
      setEmail('');
      setPassword('');
      
      // 애니메이션 트리거
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(true);
        });
      });
    } else {
      setIsAnimating(false);
    }
  }, [isOpen, modal.data]);

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && !isOpen) {
      setShouldRender(false);
    }
  };

  if (!shouldRender) return null;

  const handleClose = () => {
    closeModal();
  };

  const handleSampleLogin = () => {
    setUser({
      id: 1,
      name: '나란이 테스터',
      email: 'test@narani.com',
      profileImage: 'https://via.placeholder.com/32'
    });
    setRole('traveler');
    setIsLoggedIn(true);
    closeModal();
  };

  const handleGuideSampleLogin = () => {
    setUser({
      id: 2,
      name: '나란이 가이드',
      email: 'guide@narani.com',
      profileImage: 'https://via.placeholder.com/32'
    });
    setRole('guide');
    setIsLoggedIn(true);
    closeModal();
  };

  return createPortal(
    <div 
      className={`fixed inset-0 z-[100] flex justify-center items-center transition-colors duration-300 pointer-events-auto
        ${isAnimating ? 'lg:bg-black/50 bg-white' : 'bg-transparent'}
      `}
      onClick={(e) => {
        // 모바일에서는 배경 클릭으로 안닫힘 (모바일은 배경이 없지만, 혹시 모를 클릭 방지)
        if (window.innerWidth >= 1024) {
          handleClose();
        }
      }}
      onTransitionEnd={handleTransitionEnd}
    >
      {/* 모달 박스 */}
      <div 
        className={`relative flex flex-col bg-white w-full h-full lg:h-auto lg:w-[480px] lg:rounded-2xl lg:shadow-xl transition-all duration-300 ease-out overflow-y-auto lg:overflow-hidden
          ${isAnimating ? 'translate-y-0 lg:scale-100 opacity-100' : 'translate-y-10 lg:translate-y-0 lg:scale-95 opacity-0'}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 영역 (X 버튼) */}
        <div className="flex justify-end p-4 lg:p-5 shrink-0">
          <button 
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-800" />
          </button>
        </div>

        {/* 본문 영역 */}
        <div className="flex-1 px-6 pb-8 lg:px-8 flex flex-col">
          {/* 브랜드 & 타이틀 */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-[#F5A623] tracking-tighter mb-2">나란이</h1>
            <h2 className="text-xl font-bold text-gray-800">
              {t('header.login')}
            </h2>
          </div>

          {step === 'email' ? (
            <div className="flex flex-col gap-4 flex-1">
              <input 
                type="email"
                placeholder={t('auth.email') || '이메일 주소'} 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] transition-all text-gray-800 placeholder-gray-400"
              />
              <button 
                onClick={() => setStep('password')}
                disabled={!email}
                className="w-full bg-[#F5A623] hover:bg-[#E08C10] disabled:bg-gray-300 text-white font-bold py-3.5 rounded-xl transition-colors"
              >
                계속
              </button>

              <div className="relative my-6 flex items-center justify-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative bg-white px-4 text-sm text-gray-500">또는</div>
              </div>

              {/* 소셜 로그인 버튼 */}
              <div className="flex justify-center gap-4 mb-8">
                <button className="w-14 h-14 rounded-full bg-[#FEE500] text-[#191919] flex items-center justify-center font-black text-xl hover:opacity-90 transition-opacity">
                  K
                </button>
                <button className="w-14 h-14 rounded-full bg-[#03C75A] text-white flex items-center justify-center font-black text-xl hover:opacity-90 transition-opacity">
                  N
                </button>
                <button className="w-14 h-14 rounded-full bg-white border border-gray-200 text-gray-600 flex items-center justify-center font-black text-xl hover:bg-gray-50 transition-colors">
                  G
                </button>
                <button className="w-14 h-14 rounded-full bg-black text-white flex items-center justify-center font-black text-xl hover:opacity-90 transition-opacity">
                  A
                </button>
              </div>

              {/* 전환 링크 */}
              <div className="flex flex-col items-center mt-auto lg:mt-0 gap-4">
                <button 
                  onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2"
                >
                  {mode === 'login' 
                    ? "아직 계정이 없으신가요? 회원가입" 
                    : "이미 계정이 있으신가요? 로그인"}
                </button>
                <div className="flex gap-2">
                  <button 
                    onClick={handleSampleLogin}
                    className="text-sm font-bold text-[#F5A623] hover:text-[#E08C10] transition-colors bg-[#F5A623]/10 px-4 py-2 rounded-full"
                  >
                    여행자 샘플 로그인
                  </button>
                  <button 
                    onClick={handleGuideSampleLogin}
                    className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors bg-blue-50 px-4 py-2 rounded-full"
                  >
                    가이드 샘플 로그인
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 flex-1">
              <div className="mb-2">
                <div className="text-sm text-gray-500 mb-1">이메일</div>
                <div className="font-medium text-gray-800 px-4 py-3.5 bg-gray-100 rounded-xl truncate">
                  {email}
                </div>
              </div>
              <input 
                type="password"
                placeholder={t('auth.password') || '비밀번호'} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] transition-all text-gray-800 placeholder-gray-400"
              />
              <button 
                className="w-full bg-[#F5A623] hover:bg-[#E08C10] text-white font-bold py-3.5 rounded-xl transition-colors mt-2"
              >
                {mode === 'login' ? t('auth.login') : t('auth.register')}
              </button>
              <button 
                onClick={() => setStep('email')}
                className="w-full py-3.5 text-gray-600 font-medium hover:bg-gray-50 rounded-xl transition-colors mt-1"
              >
                {t('common.back') || '뒤로'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
