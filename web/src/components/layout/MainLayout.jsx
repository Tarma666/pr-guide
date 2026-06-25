import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import SearchBar from '../features/brochure/SearchBar';

const titleMap = {
  '/chats': '채팅',
  '/bookings': '예약 현황',
  '/profile': '프로필',
  '/settings': '설정',
  '/reviews': '리뷰 관리',
  '/guide/brochures': '내 브로셔',
  '/guide/bookings': '예약 관리',
};

const ROUTES_WITH_SEARCH = ['/', '/explore'];

export default function MainLayout() {
  const location = useLocation();
  const pageTitle = titleMap[location.pathname] || '나란이';
  
  // 루트와 /explore 외에는 showSearch = false
  const showSearch = ROUTES_WITH_SEARCH.includes(location.pathname);

  return (
    <div className="flex flex-col min-h-screen bg-white pb-[64px] lg:pb-0">
      {/* Header Sticky Container */}
      <Header showSearch={showSearch} title={pageTitle} />
      
      {/* 별도 검색 영역 (Header와 완전히 분리) */}
      {showSearch && (
        <div className="w-full bg-[#f8f8f8] py-4 lg:py-6 sticky top-0 lg:top-20 z-30 flex justify-center px-4">
          <SearchBar />
        </div>
      )}
      
      {/* Main Content Area */}
      <main className="flex-1 w-full">
        <Outlet />
      </main>
    </div>
  );
}
