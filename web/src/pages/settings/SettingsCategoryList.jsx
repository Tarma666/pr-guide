import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Bell, Globe, Coins, HelpCircle, LogOut, AlertTriangle, ChevronRight } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';

export default function SettingsCategoryList({ activeCategory, onSelect, isMobile }) {
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  const { openModal } = useUiStore();

  const menuItems = [
    { key: 'security', label: '로그인 및 보안', icon: Shield },
    { key: 'notifications', label: '알림', icon: Bell },
    { key: 'language', label: '언어 및 통화', icon: Globe, action: () => openModal('language') },
    { key: 'points', label: '포인트', icon: Coins },
    { key: 'help', label: '도움말 센터', icon: HelpCircle },
  ];

  const renderItem = (item, idx) => {
    const Icon = item.icon;
    const isActive = activeCategory === item.key;

    if (item.action) {
      return (
        <button 
          key={idx}
          onClick={item.action}
          className={`w-full flex items-center justify-between text-left transition-colors ${
            isMobile 
              ? 'px-4 py-4 bg-white hover:bg-gray-50' 
              : 'px-4 py-3 rounded-lg hover:bg-gray-100'
          }`}
        >
          <div className="flex items-center gap-3">
            <Icon size={isMobile ? 20 : 18} className="text-gray-500" />
            <span className="font-medium text-gray-700">{item.label}</span>
          </div>
          {isMobile && <ChevronRight size={18} className="text-gray-400" />}
        </button>
      );
    }

    return (
      <button 
        key={idx}
        onClick={() => onSelect(item.key)}
        className={`w-full flex items-center justify-between text-left transition-colors ${
          isMobile 
            ? 'px-4 py-4 bg-white hover:bg-gray-50' 
            : `px-4 py-3 rounded-lg ${isActive ? 'bg-gray-100 text-gray-900' : 'hover:bg-gray-50'}`
        }`}
      >
        <div className="flex items-center gap-3">
          <Icon size={isMobile ? 20 : 18} className={`${!isMobile && isActive ? 'text-gray-900' : 'text-gray-500'}`} />
          <span className={`font-medium ${!isMobile && isActive ? 'text-gray-900' : 'text-gray-700'}`}>{item.label}</span>
        </div>
        {isMobile && <ChevronRight size={18} className="text-gray-400" />}
      </button>
    );
  };

  return (
    <div className={`flex flex-col ${isMobile ? 'gap-2 w-full' : 'gap-1 w-full shrink-0'}`}>
      
      {/* Title */}
      {isMobile ? (
        <h1 className="text-2xl font-bold text-gray-900 mb-2 px-2">설정</h1>
      ) : (
        <h1 className="text-2xl font-bold text-gray-900 mb-4 px-2">설정</h1>
      )}

      {/* Main categories */}
      <div className={isMobile ? 'bg-white border border-gray-100 rounded-lg overflow-hidden shadow-sm divide-y divide-gray-100' : 'flex flex-col gap-1'}>
        {menuItems.map((item, idx) => renderItem(item, idx))}
      </div>

      {isMobile ? null : <hr className="my-4 border-gray-200" />}

      {/* Danger Zone */}
      <div className={isMobile ? 'bg-white border border-gray-100 rounded-lg overflow-hidden shadow-sm divide-y divide-gray-100 mt-2' : 'flex flex-col gap-1'}>
        <button 
          onClick={() => {
            openModal('confirm', {
              title: '로그아웃',
              message: '정말 로그아웃 하시겠습니까?',
              confirmLabel: '로그아웃',
              onConfirm: () => {
                logout();
                navigate('/');
              }
            });
          }}
          className={`w-full flex items-center gap-3 text-left transition-colors ${
            isMobile 
              ? 'px-4 py-4 bg-white hover:bg-gray-50' 
              : 'px-4 py-3 rounded-lg hover:bg-gray-100'
          }`}
        >
          <LogOut size={isMobile ? 20 : 18} className="text-gray-500" />
          <span className="font-medium text-gray-700">로그아웃</span>
        </button>

        <button 
          onClick={() => onSelect('danger')}
          className={`w-full flex items-center justify-between text-left transition-colors ${
            isMobile 
              ? 'px-4 py-4 bg-red-50 hover:bg-red-100' 
              : `px-4 py-3 rounded-lg ${activeCategory === 'danger' ? 'bg-red-50 text-red-600' : 'text-red-600 hover:bg-red-50'}`
          }`}
        >
          <div className="flex items-center gap-3">
            <AlertTriangle size={isMobile ? 20 : 18} className={isMobile ? 'text-red-600' : ''} />
            <span className={`font-medium text-red-600`}>회원 탈퇴</span>
          </div>
          {isMobile && <ChevronRight size={18} className="text-red-400" />}
        </button>
      </div>
    </div>
  );
}
