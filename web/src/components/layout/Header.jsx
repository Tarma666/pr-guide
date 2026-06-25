import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Menu, User, X } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

const LANGS = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '中文' },
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'th', label: 'ภาษาไทย' },
];

export default function Header({ showSearch = true, title = '나란이' }) {
  const navigate = useNavigate();
  const { isLoggedIn, logout } = useAuthStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const menuRef = useRef(null);

  // 드롭다운 외부 클릭 감지
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 언어 선택 저장 핸들러
  const handleLangSelect = (code) => {
    localStorage.setItem('language', code);
    setIsLangModalOpen(false);
  };

  return (
    <header className={`sticky top-0 z-40 bg-[#f8f8f8] ${showSearch ? 'hidden lg:block' : ''}`}>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8">
        
        {/* 데스크탑 레이아웃 (lg: 1024px 이상) */}
        <div className="hidden lg:flex items-center justify-between h-20 gap-6">
          {/* 좌측: 로고 */}
          <div 
            onClick={() => navigate('/')}
            className="text-[#F5A623] font-black text-2xl cursor-pointer shrink-0 tracking-tighter"
          >
            나란이
          </div>

          {/* 중앙: 빈 공간 (검색바 별도 영역으로 분리) */}
          <div className="flex-1"></div>

          {/* 우측: 버튼 그룹 */}
          <div className="flex items-center gap-2 shrink-0 relative" ref={menuRef}>
            {/* 가이드 등록하기 버튼 */}
            <button className="text-sm font-medium text-gray-800 hover:bg-gray-50 px-4 py-2.5 rounded-full transition-colors mr-1">
              가이드 등록하기
            </button>
            
            {/* 언어/국가 아이콘 */}
            <button 
              onClick={() => setIsLangModalOpen(true)}
              className="p-2.5 hover:bg-gray-50 rounded-full transition-colors mr-1"
            >
              <Globe className="w-5 h-5 text-gray-800" />
            </button>

            {/* 햄버거 메뉴 아이콘 */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex items-center gap-3 border border-gray-200 p-2 pl-3.5 rounded-full hover:shadow-md transition-all"
            >
              <Menu className="w-4 h-4 text-gray-800" />
              <div className="bg-gray-500 text-white rounded-full p-1.5">
                <User className="w-4 h-4" />
              </div>
            </button>

            {/* 햄버거 드롭다운 */}
            {isMenuOpen && (
              <div className="absolute top-[calc(100%+8px)] right-0 w-64 bg-white rounded-2xl shadow-[0_8px_28px_rgba(0,0,0,0.12)] border border-gray-100 py-3">
                {isLoggedIn ? (
                  <>
                    <div onClick={() => { navigate('/chats'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-800">채팅</div>
                    <div onClick={() => { navigate('/bookings'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-800">예약 현황</div>
                    <div onClick={() => { navigate('/profile'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-800">프로필</div>
                    <div className="h-px bg-gray-200 my-1.5"></div>
                    <div className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">알림</div>
                    <div onClick={() => { navigate('/settings'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">설정</div>
                    <div onClick={() => { setIsLangModalOpen(true); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">언어 및 통화</div>
                    <div className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">도움말 센터</div>
                    <div className="h-px bg-gray-200 my-1.5"></div>
                    <div className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">가이드 등록하기</div>
                    <div className="h-px bg-gray-200 my-1.5"></div>
                    <div onClick={() => { logout(); setIsMenuOpen(false); navigate('/'); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-red-500">로그아웃</div>
                  </>
                ) : (
                  <>
                    <div onClick={() => { setIsLangModalOpen(true); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-800">언어 및 통화</div>
                    <div className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-800">도움말 센터</div>
                    <div className="h-px bg-gray-200 my-1.5"></div>
                    <div className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">가이드 등록하기</div>
                    <div className="h-px bg-gray-200 my-1.5"></div>
                    <div onClick={() => { navigate('/auth/login'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-bold text-[#F5A623]">로그인 또는 회원가입</div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 모바일 레이아웃 (~1024px 미만) */}
        <div className="lg:hidden flex items-center justify-center py-4 w-full h-16">
          <span className="font-bold text-lg text-gray-800">{title}</span>
        </div>

      </div>

      {/* 언어 선택 모달 */}
      {isLangModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 transition-opacity">
          <div className="bg-white rounded-2xl w-11/12 max-w-2xl p-6 relative">
            <button 
              onClick={() => setIsLangModalOpen(false)}
              className="absolute top-5 left-5 p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
            <h2 className="text-xl font-bold mb-8 text-center mt-1">언어 및 지역 설정</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {LANGS.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => handleLangSelect(lang.code)}
                  className="flex flex-col items-center justify-center py-5 border border-gray-200 rounded-xl hover:border-gray-800 hover:bg-gray-50 transition-all group"
                >
                  <span className="font-medium text-gray-800 group-hover:text-black">{lang.label}</span>
                </button>
              ))}
            </div>
            
            <div className="mt-8 text-center text-sm text-gray-500">
              * 실제 번역 기능은 추후 연동될 예정입니다.
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
