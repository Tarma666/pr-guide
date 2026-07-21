import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { DUMMY_GUIDES, DUMMY_TRAVELERS } from '../../mocks/usersData';

// TODO: 검증 후 제거
export default function DevUserSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, setUser, setRole, setIsLoggedIn } = useAuthStore();

  if (!import.meta.env.DEV) return null;

  const handleSwitchUser = (targetUser, role) => {
    setUser({ ...targetUser });
    setRole(role);
    setIsLoggedIn(true);
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-[9999]">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center font-bold text-xs"
      >
        DEV
      </button>

      {isOpen && (
        <div className="absolute bottom-12 right-0 bg-white border border-gray-200 rounded-lg shadow-xl p-3 w-64 text-sm flex flex-col gap-2">
          <div className="font-bold border-b pb-1">유저 스위처 (현재: {user?.name})</div>
          
          <div className="text-xs font-semibold text-gray-500 mt-1">가이드</div>
          {DUMMY_GUIDES.map(g => (
            <button 
              key={g.id}
              onClick={() => handleSwitchUser(g, 'guide')}
              className={`text-left px-2 py-1 rounded transition-colors ${user?.id === g.id ? 'bg-indigo-100 text-indigo-700 font-bold' : 'hover:bg-gray-100'}`}
            >
              {g.name} (자격: {g.licenses.length > 0 ? g.licenses.map(l => l.status === 'verified' ? l.language : l.status).join(',') : '없음'})
            </button>
          ))}

          <div className="text-xs font-semibold text-gray-500 mt-1">여행자</div>
          {DUMMY_TRAVELERS.slice(0, 2).map(t => (
            <button 
              key={t.id}
              onClick={() => handleSwitchUser(t, 'traveler')}
              className={`text-left px-2 py-1 rounded transition-colors ${user?.id === t.id ? 'bg-indigo-100 text-indigo-700 font-bold' : 'hover:bg-gray-100'}`}
            >
              {t.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
