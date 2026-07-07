import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useChatStore } from '../../stores/chatStore';
import { Search, Settings, MessageSquare } from 'lucide-react';
import ChatRoomPage from './ChatRoomPage';
import ImageWithFallback from '../../components/common/ImageWithFallback';

const DUMMY_CHATS = [
  {
    id: 1,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '서울 강남 현지인 투어',
    guideName: 'Tarma',
    lastMessage: '길이 복잡하니 조심해서 오세요.',
    lastMessageAt: '2025-08-08T13:54:00',
    unreadCount: 2,
    status: 'inquiring',
  },
  {
    id: 2,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '성수동 카페 핫플 투어',
    guideName: 'Mina',
    lastMessage: '네, 내일 뵙겠습니다!',
    lastMessageAt: '2025-08-05T10:00:00',
    unreadCount: 0,
    status: 'booked',
  },
  {
    id: 2010,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '서울 강남 현지인 투어',
    guideName: 'Tarma',
    lastMessage: '네, 해당 날짜 가능합니다!',
    lastMessageAt: '2025-08-01T14:30:00',
    unreadCount: 2,
    status: 'inquiring',
  },
  {
    id: 1010,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '부산 해운대 맛집 투어',
    guideName: 'Mia',
    lastMessage: '예약이 확정되었습니다.',
    lastMessageAt: '2025-07-30T09:00:00',
    unreadCount: 0,
    status: 'booked',
    isSystem: true,
  },
  {
    id: 3,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '강릉 로컬 카페 투어',
    guideName: 'June',
    lastMessage: '가격 견적 부탁드립니다.',
    lastMessageAt: '2025-07-28T18:00:00',
    unreadCount: 0,
    status: 'inquiring',
  },
  { id: 4, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '제주도 오름 트레킹', guideName: 'Alex', lastMessage: '내일 아침 8시에 뵙겠습니다.', lastMessageAt: '2025-07-27T20:15:00', unreadCount: 1, status: 'booked' },
  { id: 5, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '전주 한옥마을 스냅 투어', guideName: 'Sarah', lastMessage: '사진 샘플 보내드렸습니다!', lastMessageAt: '2025-07-27T10:05:00', unreadCount: 0, status: 'inquiring' },
  { id: 5010, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '경주 야경 워킹 투어', guideName: 'Hoon', lastMessage: '네, 가족 단위도 너무 좋습니다.', lastMessageAt: '2025-07-26T22:30:00', unreadCount: 0, status: 'booked' },
  { id: 7, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '속초 바다낚시 체험', guideName: 'Captain Lee', lastMessage: '예약금 입금 확인되었습니다.', lastMessageAt: '2025-07-25T15:40:00', unreadCount: 0, status: 'booked', isSystem: true },
  { id: 8, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '서울 성수동 팝업스토어 정복', guideName: 'Jenny', lastMessage: '현재 웨이팅 상황이 어떤가요?', lastMessageAt: '2025-07-24T11:20:00', unreadCount: 3, status: 'inquiring' },
  { id: 9, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '제주 애월 해안도로 자전거 투어', guideName: 'Roy', lastMessage: '자전거 대여비 포함인가요?', lastMessageAt: '2025-07-23T09:10:00', unreadCount: 0, status: 'inquiring' },
  { id: 10, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '부산 영도 포장마차촌 투어', guideName: 'Min', lastMessage: '네, 비 오면 실내 코스로 변경됩니다.', lastMessageAt: '2025-07-22T17:55:00', unreadCount: 1, status: 'booked' },
  { id: 11, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '여수 밤바다 낭만 투어', guideName: 'David', lastMessage: '일정표 다시 확인 부탁드립니다.', lastMessageAt: '2025-07-21T21:00:00', unreadCount: 0, status: 'booked' },
  { id: 12, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '안동 하회마을 전통 투어', guideName: 'Grandpa', lastMessage: '점심식사는 한정식으로 예약해뒀습니다.', lastMessageAt: '2025-07-20T12:30:00', unreadCount: 0, status: 'booked' },
  { id: 13, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '수원 화성 성곽길 걷기', guideName: 'Elsa', lastMessage: '운동화 필수입니다!', lastMessageAt: '2025-07-19T14:45:00', unreadCount: 0, status: 'inquiring' },
  { id: 14, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '인천 차이나타운 먹방 투어', guideName: 'Wang', lastMessage: '짬뽕 맛집으로 안내할게요.', lastMessageAt: '2025-07-18T13:20:00', unreadCount: 5, status: 'inquiring' },
  { id: 15, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '포항 호미곶 일출 투어', guideName: 'Sunny', lastMessage: '새벽 4시 출발입니다.', lastMessageAt: '2025-07-17T08:15:00', unreadCount: 0, status: 'booked' },
  { id: 16, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '남해 다랭이마을 투어', guideName: 'Ocean', lastMessage: '버스로 이동하나요?', lastMessageAt: '2025-07-16T16:50:00', unreadCount: 0, status: 'inquiring' },
  { id: 17, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '춘천 닭갈비 골목 투어', guideName: 'Chef', lastMessage: '매운거 잘 드시나요?', lastMessageAt: '2025-07-15T11:11:00', unreadCount: 1, status: 'inquiring' },
  { id: 18, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '대구 김광석거리 투어', guideName: 'Music', lastMessage: '근처 주차장 알려주세요.', lastMessageAt: '2025-07-14T19:30:00', unreadCount: 0, status: 'inquiring' },
  { id: 19, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '광주 송정역 시장 투어', guideName: 'Market', lastMessage: '기차표 예매했습니다.', lastMessageAt: '2025-07-13T10:40:00', unreadCount: 0, status: 'booked' },
  { id: 20, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '대전 성심당 빵지순례', guideName: 'Bread', lastMessage: '튀김소보로 꼭 살수있게 해주세요.', lastMessageAt: '2025-07-12T15:05:00', unreadCount: 2, status: 'inquiring' },
  { id: 21, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '군산 근대문화역사 투어', guideName: 'History', lastMessage: '코스 요약본 보내드립니다.', lastMessageAt: '2025-07-11T12:00:00', unreadCount: 0, status: 'booked' },
  { id: 22, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '울릉도 독도 탐방', guideName: 'Island', lastMessage: '배편 결항으로 취소되었습니다.', lastMessageAt: '2025-07-10T09:00:00', unreadCount: 0, status: 'booked', isSystem: true },
  { id: 23, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '제주 우도 스쿠터 투어', guideName: 'Rider', lastMessage: '면허증 꼭 챙겨오세요!', lastMessageAt: '2025-07-09T17:20:00', unreadCount: 1, status: 'booked' },
  {
    id: 3010,
    brochureThumbnail: 'https://images.unsplash.com/photo-1596700673412-2c0f20d6f2fb?auto=format&fit=crop&q=80&w=800',
    brochureTitle: '제주도 푸른 밤 투어 (완료)',
    guideName: 'Kim',
    lastMessage: '투어가 완료되었습니다.',
    lastMessageAt: '2024-05-03T18:00:00',
    unreadCount: 0,
    status: 'booked',
    isSystem: true,
  },
  {
    id: 4010,
    brochureThumbnail: 'https://via.placeholder.com/64',
    brochureTitle: '강릉 바다 드라이브 (취소)',
    guideName: 'Lee',
    lastMessage: '취소된 예약입니다.',
    lastMessageAt: '2025-10-01T10:00:00',
    unreadCount: 0,
    status: 'booked',
    isSystem: true,
  }
];

export default function ChatListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const selectedChatId = id ? Number(id) : null;
  const { chatList, setChatList } = useChatStore();
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (chatList.length === 0) {
      setChatList(DUMMY_CHATS);
    }
  }, [chatList.length, setChatList]);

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
                const isSelected = selectedChatId === chat.id;
                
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
                      alt={chat.brochureTitle}
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                    />

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      {/* Row 1: Title & Time */}
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-sm font-medium text-gray-900 truncate">
                          {chat.brochureTitle}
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
