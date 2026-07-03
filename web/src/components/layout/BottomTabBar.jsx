import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, MessageCircle, Calendar, User, Heart, LogIn, FileText } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import { useTranslation } from 'react-i18next';

export default function BottomTabBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location;
  const { t } = useTranslation();

  const { isLoggedIn, role } = useAuthStore();
  const { openModal } = useUiStore();

  // 활성화 조건
  const isExplore = pathname === '/' || pathname.startsWith('/explore');
  const isWishlists = pathname.startsWith('/wishlists');
  const isChats = pathname.startsWith('/chats');
  const isBookings = pathname.startsWith('/bookings') || pathname.startsWith('/guide/bookings');
  const isBrochures = pathname.startsWith('/guide/brochures');
  const isProfile = pathname.startsWith('/profile') || pathname.startsWith('/settings');

  // 로그인 상태에 따른 탭 구성
  const tabs = isLoggedIn ? (
    role === 'guide' ? [
      { id: 'explore', label: t('common.explore') || '탐색', icon: Search, isActive: isExplore, path: '/explore' },
      { id: 'chats', label: t('common.chats') || '채팅', icon: MessageCircle, isActive: isChats, path: '/chats' },
      { id: 'bookings', label: t('common.bookings') || '예약', icon: Calendar, isActive: isBookings, path: '/bookings' },
      { id: 'brochures', label: '브로셔 관리', icon: FileText, isActive: isBrochures, path: '/guide/brochures' },
      { id: 'profile', label: t('common.profile') || '프로필', icon: User, isActive: isProfile, path: '/profile' }
    ] : [
      { id: 'explore', label: t('common.explore') || '탐색', icon: Search, isActive: isExplore, path: '/explore' },
      { id: 'wishlists', label: t('common.wishlists') || '위시리스트', icon: Heart, isActive: isWishlists, path: '/wishlists' },
      { id: 'chats', label: t('common.chats') || '채팅', icon: MessageCircle, isActive: isChats, path: '/chats' },
      { id: 'bookings', label: t('common.bookings') || '예약', icon: Calendar, isActive: isBookings, path: '/bookings' },
      { id: 'profile', label: t('common.profile') || '프로필', icon: User, isActive: isProfile, path: '/profile' }
    ]
  ) : [
    { id: 'explore', label: t('common.explore') || '탐색', icon: Search, isActive: isExplore, path: '/explore' },
    { id: 'wishlists', label: t('common.wishlists') || '위시리스트', icon: Heart, isActive: isWishlists, action: () => openModal('auth', { mode: 'login' }) },
    { id: 'login', label: t('header.login') || '로그인', icon: LogIn, isActive: false, action: () => openModal('auth', { mode: 'login' }) }
  ];

  const handleTabClick = (tab) => {
    if (tab.action) {
      tab.action();
    } else if (tab.path) {
      navigate(tab.path);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 h-[64px] bg-white border-t border-gray-200 z-40 lg:hidden flex justify-around items-center px-2 pb-safe">
      {tabs.map(tab => {
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab)}
            className={`flex flex-col items-center justify-center w-full h-full gap-1 ${
              tab.isActive ? 'text-[#F5A623]' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Icon className="w-6 h-6" strokeWidth={tab.isActive ? 2.5 : 2} />
            <span className={`text-[10px] ${tab.isActive ? 'font-bold' : 'font-medium'}`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
