import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Globe, Menu, User, X, Bookmark } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import Modal from '../common/Modal';
import { useTranslation } from 'react-i18next';
import { useUiStore } from '../../stores/uiStore';

const LANGS = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '中文' },
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'th', label: 'ภาษาไทย' },
];

export default function Header({ showSearch = true, title = '나란이', isScrolled = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  // Auth state
  const { isLoggedIn, logout, role, setRole, setUser } = useAuthStore();
  const { openModal } = useUiStore();
  const { t, i18n } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [showGuideOnboarding, setShowGuideOnboarding] = useState(false);
  const menuRef = useRef(null);

  const executeSwitchToGuide = () => {
    setRole('guide');
    setUser({ id: 2, name: 'Tarma', email: 'guide@narani.com', profileImage: 'https://via.placeholder.com/32' });
    navigate('/');
  };

  const handleSwitchToGuide = () => {
    const hasSeen = localStorage.getItem('guideOnboardingSeen');
    if (!hasSeen) {
      setShowGuideOnboarding(true);
    } else {
      executeSwitchToGuide();
    }
  };

  const confirmGuideOnboarding = () => {
    localStorage.setItem('guideOnboardingSeen', 'true');
    setShowGuideOnboarding(false);
    executeSwitchToGuide();
  };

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
    localStorage.setItem('narani_lang', code);
    i18n.changeLanguage(code);
    setIsLangModalOpen(false);
  };

  const isMainPage = location.pathname === '/' || location.pathname === '/explore';

  return (
    <header className={`relative z-50 pointer-events-none ${showSearch ? 'hidden lg:block' : ''} ${isMainPage ? '' : 'bg-white border-b border-gray-200'}`}>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8">
        
        {/* 데스크탑 레이아웃 (lg: 1024px 이상) */}
        <div className="hidden lg:flex items-center justify-between h-20 gap-6">
          {/* 좌측: 로고 */}
          <div 
            onClick={() => navigate('/')}
            className="text-[#F5A623] font-black text-2xl cursor-pointer shrink-0 tracking-tighter pointer-events-auto"
          >
            나란이
          </div>

          {/* 중앙: 빈 공간 (검색바 별도 영역으로 분리) */}
          <div className="flex-1"></div>

          {/* 우측: 버튼 그룹 */}
          <div className="flex items-center gap-2 shrink-0 relative pointer-events-auto" ref={menuRef}>
            {/* 테스트용 역할 전환 버튼 */}
            {isLoggedIn && (
              <div className="flex items-center bg-gray-100 p-1 rounded-full mr-2">
                <button
                  onClick={() => {
                    setRole('traveler');
                    setUser({ id: 1, name: '여행자1', email: 'test@narani.com', profileImage: 'https://via.placeholder.com/32' });
                    navigate('/');
                  }}
                  className={`px-3 py-1.5 text-xs font-bold rounded-full transition-colors ${
                    role !== 'guide' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  여행자
                </button>
                <button
                  onClick={handleSwitchToGuide}
                  className={`px-3 py-1.5 text-xs font-bold rounded-full transition-colors ${
                    role === 'guide' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  가이드
                </button>
              </div>
            )}

            {/* 가이드 등록하기 버튼 */}
            {role !== 'guide' && (
              <button className="text-sm font-medium text-gray-800 hover:bg-gray-50 px-4 py-2.5 rounded-full transition-colors mr-1">
                {t('header.registerGuide')}
              </button>
            )}

            {/* 위시리스트 아이콘 */}
            <div className={`transition-all duration-300 ease-in-out overflow-hidden flex items-center ${showSearch && !isScrolled ? 'w-0 opacity-0 pointer-events-none' : 'w-[40px] opacity-100'}`}>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (isLoggedIn) {
                    openModal('wishlist');
                  } else {
                    openModal('auth', { mode: 'login' });
                  }
                }}
                className="p-2.5 hover:bg-gray-50 rounded-full transition-colors shrink-0"
              >
                <Bookmark className="w-5 h-5 text-gray-800" />
              </button>
            </div>
            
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
                    <div onClick={() => { navigate('/chats'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-800">{t('nav.chat')}</div>
                    <div onClick={() => { navigate('/bookings'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-800">{t('nav.booking')}</div>
                    {role === 'traveler' && (
                      <div onClick={() => { navigate('/plans'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-800">플랜</div>
                    )}
                    <div onClick={() => { navigate('/profile'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-800">{t('nav.profile')}</div>
                    <div className="h-px bg-gray-200 my-1.5"></div>
                    <div className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">{t('header.alarm')}</div>
                    <div onClick={() => { navigate('/settings'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">{t('header.settings')}</div>
                    <div onClick={() => { setIsLangModalOpen(true); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">{t('header.languageAndCurrency')}</div>
                    <div className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">{t('header.helpCenter')}</div>
                    <div className="h-px bg-gray-200 my-1.5"></div>
                    {role === 'guide' ? (
                      <>
                        <div onClick={() => { navigate('/guide/brochures'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">브로셔 관리</div>
                        <div onClick={() => { navigate('/guide/plans'); setIsMenuOpen(false); }} className="hidden lg:block px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">플랜 게시판</div>
                        <div onClick={() => { navigate('/reviews'); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">리뷰</div>
                      </>
                    ) : (
                      <div className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">{t('header.registerGuide')}</div>
                    )}
                    <div className="h-px bg-gray-200 my-1.5"></div>
                    <div 
                      onClick={() => { 
                        setIsMenuOpen(false);
                        openModal('confirm', {
                          title: '정말 로그아웃 하시겠습니까?',
                          confirmLabel: '로그아웃',
                          onConfirm: () => {
                            logout();
                            navigate('/');
                          }
                        });
                      }} 
                      className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-red-500"
                    >
                      {t('header.logout')}
                    </div>
                  </>
                ) : (
                  <>
                    <div onClick={() => { setIsLangModalOpen(true); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-800">{t('header.languageAndCurrency')}</div>
                    <div className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-800">{t('header.helpCenter')}</div>
                    <div className="h-px bg-gray-200 my-1.5"></div>
                    <div className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-600">{t('header.registerGuide')}</div>
                    <div className="h-px bg-gray-200 my-1.5"></div>
                    <div onClick={() => { openModal('auth', { mode: 'login' }); setIsMenuOpen(false); }} className="px-5 py-3 hover:bg-gray-50 cursor-pointer text-sm font-bold text-[#F5A623]">{t('header.login')}</div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 모바일 레이아웃 (~1024px 미만) */}
        <div className="lg:hidden flex items-center py-4 px-4 w-full h-16 pointer-events-auto">
          <div className="flex-1 flex justify-start">
            {isLoggedIn && (
              <div className="flex items-center bg-gray-100 p-0.5 rounded-full scale-[0.85] origin-left -ml-2 sm:ml-0 sm:scale-100">
                <button
                  onClick={() => {
                    setRole('traveler');
                    setUser({ id: 1, name: '여행자1', email: 'test@narani.com', profileImage: 'https://via.placeholder.com/32' });
                    navigate('/');
                  }}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-full transition-colors ${
                    role !== 'guide' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                  }`}
                >
                  여행자
                </button>
                <button
                  onClick={handleSwitchToGuide}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-full transition-colors ${
                    role === 'guide' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                  }`}
                >
                  가이드
                </button>
              </div>
            )}
          </div>
          <span className="text-lg font-semibold text-[#F5A623] shrink-0">{title}</span>
          <div className="flex-1 flex justify-end">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                if (isLoggedIn) {
                  openModal('wishlist');
                } else {
                  openModal('auth', { mode: 'login' });
                }
              }}
              className="p-2 hover:bg-gray-50 rounded-full transition-colors -mr-2"
            >
              <Bookmark className="w-5 h-5 text-gray-800" />
            </button>
          </div>
        </div>

      </div>

      {/* 언어 선택 모달 (공통 컴포넌트 활용) */}
      <Modal 
        isOpen={isLangModalOpen} 
        onClose={() => setIsLangModalOpen(false)}
        title={t('header.languageAndCurrency')}
      >
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 lg:p-4">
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
      </Modal>

      {/* 가이드 온보딩 모달 */}
      <Modal 
        isOpen={showGuideOnboarding} 
        onClose={() => setShowGuideOnboarding(false)}
        title="가이드가 되신 걸 환영해요!"
        variant="dialog"
      >
        <div className="flex flex-col gap-6 py-2">
          <p className="text-gray-700 whitespace-pre-line leading-relaxed">
            여행 중 여행자님의 개별 요청(예: 야식 추천, 심야 도움 등)은
            자유롭게 응답 여부를 결정하실 수 있어요.
            응답하지 않아도 페널티가 없습니다.
          </p>
          <div className="flex gap-2 mt-2">
            <button 
              onClick={confirmGuideOnboarding}
              className="w-full py-3.5 bg-[#F5A623] text-white font-bold rounded-xl hover:bg-[#E08C10] transition-colors"
            >
              확인했어요
            </button>
          </div>
        </div>
      </Modal>
    </header>
  );
}
