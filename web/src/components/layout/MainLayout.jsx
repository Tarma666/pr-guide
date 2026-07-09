import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation, ScrollRestoration } from 'react-router-dom';
import Header from './Header';
import SearchBar from '../features/brochure/SearchBar';
import BottomTabBar from './BottomTabBar';

const getPageTitle = (pathname) => {
  if (pathname.startsWith('/chats')) return '채팅';
  if (pathname.startsWith('/bookings')) return '나의 브로셔';
  if (pathname.startsWith('/plans')) return '내 플랜';

  if (pathname.startsWith('/profile')) return '프로필';
  if (pathname.startsWith('/settings')) return '설정';
  if (pathname.startsWith('/reviews')) return '리뷰 관리';
  if (pathname === '/guide/brochures/new') return '새 브로셔 등록';
  if (pathname.startsWith('/guide/brochures')) return '내 브로셔';
  if (pathname.startsWith('/explore/')) return '브로셔 상세';
  return '나란이';
};

const ROUTES_WITH_SEARCH = ['/', '/explore'];

export default function MainLayout() {
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);
  
  // 루트와 /explore 외에는 showSearch = false
  const showSearch = ROUTES_WITH_SEARCH.includes(location.pathname);
  
  // 브로셔 상세 페이지 여부 확인
  const isBrochureDetail = location.pathname.match(/^\/explore\/\d+/);

  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(true);
  const lastScrollY = useRef(0);
  const isSnapping = useRef(false);

  useEffect(() => {
    if (!showSearch) {
      setIsScrolled(false);
      setIsSearchExpanded(false);
      return;
    }

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (isSnapping.current) {
        if (currentScrollY === 0) isSnapping.current = false;
        setIsScrolled(currentScrollY > 50);
        lastScrollY.current = currentScrollY;
        return;
      }

      // 50px 지점에서 위로 스크롤 시 강제로 0px로 스크롤 (스냅 효과)
      if (currentScrollY < lastScrollY.current && currentScrollY > 0 && currentScrollY <= 50) {
        isSnapping.current = true;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // 스크롤이 정확히 0에 도달하지 않더라도 락을 풀어주기 위한 타임아웃
        setTimeout(() => { isSnapping.current = false; }, 500);
      }

      setIsScrolled(currentScrollY > 50);
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [showSearch]);

  const hiddenTabbarRoutes = ['/auth/login', '/auth/register'];
  const isChatRoom = location.pathname.startsWith('/chats/') && location.pathname !== '/chats';
  const isBookingDetail = location.pathname.startsWith('/bookings/') && location.pathname !== '/bookings';
  const showTabbar = !hiddenTabbarRoutes.includes(location.pathname) && !isChatRoom && !isBrochureDetail && !isBookingDetail;

  const isChatsPage = location.pathname.startsWith('/chats');

  return (
    <div className={`flex flex-col ${isChatsPage ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'} bg-white ${(isChatRoom || isBookingDetail) ? '' : 'pb-[64px] lg:pb-0'}`}>
      
      {/* =========================================
          Single Sticky Container (z-50)
      ========================================= */}
      <div className={`sticky top-0 z-50 bg-[#f8f8f8] flex flex-col ${(isBrochureDetail || isChatRoom || isBookingDetail) ? 'hidden lg:flex' : ''}`}>
        {/* Header: z-30 (투명 배경, 중앙 클릭 통과) */}
        <Header showSearch={showSearch} title={pageTitle} isScrolled={isScrolled} />
        
        {/* SearchBar 영역: z-20 (Header 뒤로 들어감) */}
        {showSearch && (
          <div className={`w-full flex justify-center px-4 transition-all duration-300 ease-in-out relative z-20 ${
            !isSearchExpanded ? 'py-0 max-h-0 overflow-visible' : 'py-4 lg:pt-0 lg:pb-[30px] max-h-[150px]'
          }`}>
            <SearchBar isScrolled={isScrolled} onExpandedChange={setIsSearchExpanded} />
          </div>
        )}
      </div>
      
      {/* Main Content Area */}
      <main className={`flex-1 w-full flex flex-col ${location.pathname.startsWith('/chats') ? 'min-h-0' : ''}`}>
        <Outlet />
      </main>

      {/* 모바일 하단 탭바 */}
      {showTabbar && <BottomTabBar />}
      <ScrollRestoration />
    </div>
  );
}
