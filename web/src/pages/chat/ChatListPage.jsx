import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useChatStore } from '../../stores/chatStore';
import { Search, Settings, MessageSquare } from 'lucide-react';
import ChatRoomPage from './ChatRoomPage';
import ImageWithFallback from '../../components/common/ImageWithFallback';

export default function ChatListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const selectedChatId = id || null;
  const { chatList } = useChatStore();
  const [activeTab, setActiveTab] = useState('all');

  const filteredChats = chatList.filter((chat) => {
    if (activeTab === 'inquiring') return chat.status === 'inquiring';
    if (activeTab === 'booked') return chat.status === 'booked';
    return true;
  });

  const sortedChats = [...filteredChats].sort(
    (a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt)
  );

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    const today = new Date();
    const isToday =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();

    if (isToday) {
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${hours}:${minutes}`;
    } else {
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${month}/${day}`;
    }
  };

  const handleChatClick = (chatId) => {
    const isAlreadyInChatRoom = location.pathname !== '/chats';
    navigate(`/chats/${chatId}`, { replace: isAlreadyInChatRoom });
  };

  const renderEmptyState = () => {
    let mainText = '메시지가 없습니다';
    let subText = '브로셔를 탐색하고 가이드에게 문의해보세요.';
    
    if (activeTab === 'inquiring') {
      mainText = '진행 중인 문의가 없습니다';
      subText = '새로운 메시지를 받으면 여기에 표시됩니다.';
    } else if (activeTab === 'booked') {
      mainText = '확정된 예약이 없습니다';
      subText = '새로운 메시지를 받으면 여기에 표시됩니다.';
    }

    return (
      <div className="flex flex-col items-center justify-center h-full gap-1 px-4 text-center">
        <MessageSquare className="text-gray-300 mb-3" size={48} strokeWidth={1.5} />
        <h3 className="text-base font-medium text-gray-800">{mainText}</h3>
        <p className="text-sm text-gray-500 mt-1">{subText}</p>
        
        {activeTab === 'all' && (
          <button 
            onClick={() => navigate('/explore')}
            className="border border-gray-300 rounded-lg px-4 py-2 text-sm mt-3 hover:bg-gray-50 transition-colors text-gray-700 font-medium"
          >
            브로셔 탐색하기
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full flex-1 overflow-hidden bg-white w-full max-w-[1440px] mx-auto">
      {/* Left Panel */}
      <div className={`flex flex-col w-full lg:w-[360px] flex-shrink-0 lg:border-r lg:border-gray-200 h-full ${selectedChatId ? 'hidden lg:flex' : ''}`}>
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 shrink-0">
          <h1 className="hidden lg:block text-xl font-semibold text-gray-900">메시지</h1>
          <div className="flex items-center space-x-1">
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
              <Search size={20} />
            </button>
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex gap-2 px-4 pb-3 shrink-0">
          {[
            { id: 'all', label: '전체' },
            { id: 'inquiring', label: '문의중' },
            { id: 'booked', label: '예약확정' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`transition-colors ${
                activeTab === tab.id
                  ? 'bg-black text-white border border-black rounded-full px-4 py-1.5 text-sm font-medium'
                  : 'border border-gray-300 bg-transparent text-gray-600 rounded-full px-4 py-1.5 text-sm hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {sortedChats.length > 0 ? (
            <ul className="flex flex-col">
              {sortedChats.map((chat) => {
                const isSelected = String(selectedChatId) === String(chat.id);
                
                return (
                  <li
                    key={chat.id}
                    onClick={() => handleChatClick(chat.id)}
                    className={`flex items-start gap-3 px-4 py-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                      isSelected ? 'lg:bg-gray-100' : ''
                    }`}
                  >
                    {/* Thumbnail */}
                    <ImageWithFallback
                      src={chat.brochureThumbnail}
                      alt={chat.brochureTitle || '플랜 문의'}
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                    />

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      {/* Row 1: Title & Time */}
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-sm font-medium text-gray-900 truncate">
                          {chat.brochureTitle || '플랜 문의'}
                        </span>
                        <span className="text-xs text-gray-400 flex-shrink-0">
                          {formatTime(chat.lastMessageAt)}
                        </span>
                      </div>

                      {/* Row 2: Guide Name */}
                      <div className="text-xs text-gray-500 mt-0.5 truncate">
                        {chat.guideName}
                      </div>

                      {/* Row 3: Last Message & Badge */}
                      <div className="flex justify-between items-center mt-1">
                        <span 
                          className={`text-sm truncate flex-1 mr-2 ${
                            chat.isSystem || chat.lastMessage?.includes('예약이 확정') 
                              ? 'italic text-gray-500' 
                              : 'text-gray-500'
                          }`}
                        >
                          {chat.lastMessage}
                        </span>
                        {chat.unreadCount > 0 && (
                          <span className="bg-[#F5A623] text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1 flex-shrink-0 font-bold">
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            renderEmptyState()
          )}
        </div>
      </div>

      {/* Right Panel (Desktop only) */}
      <div className={`flex-1 bg-white overflow-hidden h-full ${selectedChatId ? 'block' : 'hidden lg:block'}`}>
        {selectedChatId ? (
          <div className="w-full h-full relative">
            <ChatRoomPage chatId={selectedChatId} />
          </div>
        ) : (
          <div className="w-full h-full bg-white"></div>
        )}
      </div>
    </div>
  );
}
