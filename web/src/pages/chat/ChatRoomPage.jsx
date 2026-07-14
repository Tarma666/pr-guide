import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useChatStore } from '../../stores/chatStore';
import { useUiStore } from '../../stores/uiStore';
import { ChevronLeft, Send, Plus, Image as ImageIcon, ClipboardList, MessageSquare } from 'lucide-react';
import ImageWithFallback from '../../components/common/ImageWithFallback';

import BookingRequestSheet from '../../components/features/chat/BookingRequestSheet';
import BookingAgreementCard from '../../components/features/chat/BookingAgreementCard';
import ScheduleProposalSheet from '../../components/features/chat/ScheduleProposalSheet';
import ItinerarySummarySheet from '../../components/features/chat/ItinerarySummarySheet';

const dummyBrochureItinerary = {
  1: [
    { time: '09:00', title: '압구정 갤러리아 오픈런 대기' },
    { time: '11:00', title: '가로수길' },
    { time: '13:00', title: '점심 식사 — OO식당' },
  ],
  2: [
    { time: '10:00', title: '북촌 한옥마을' },
    { time: '14:00', title: '인사동 거리 투어' },
  ],
};

const DUMMY_ROOMS = {
  1: {
    id: 1,
  brochureId: 1,
  brochureThumbnail: 'https://via.placeholder.com/32',
  brochureTitle: '서울 강남 현지인 투어',
  guideName: 'Tarma',
  guideProfileImage: 'https://via.placeholder.com/32',
  status: 'inquiring',
  messages: [
    {
      id: 1,
      senderId: 99,
      content: '채팅이 시작되었습니다.\n여행 날짜: 2025.08.01 ~ 08.03\n인원: 2명\n요청사항: 저녁 맛집 위주로 부탁드려요',
      contentType: 'system',
      createdAt: '2025-08-01T10:00:00',
      isRead: true,
    },
    {
      id: 2,
      senderId: 1,
      content: '안녕하세요! 해당 날짜 가능한가요?',
      contentType: 'text',
      createdAt: '2025-08-01T10:01:00',
      isRead: true,
    },
    { id: 3, senderId: 2, content: '네, 가능합니다! 어떤 스타일의 맛집을 원하시나요?', contentType: 'text', createdAt: '2025-08-01T10:05:00', isRead: true },
    { id: 4, senderId: 1, content: '해산물보다는 고기를 좋아해서, 삼겹살이나 소고기 맛집 위주로 부탁드릴게요!', contentType: 'text', createdAt: '2025-08-01T10:06:00', isRead: true },
    { id: 5, senderId: 2, content: '아! 그러시군요. 강남역 근처에 정말 맛있는 흑돼지 전문점이 있습니다.', contentType: 'text', createdAt: '2025-08-01T10:07:00', isRead: true },
    { id: 6, senderId: 2, content: '이름은 "꿉당"인데, 미쉐린 가이드에도 나오고 고기를 다 구워주셔서 아주 편해요.', contentType: 'text', createdAt: '2025-08-01T10:07:30', isRead: true },
    { id: 7, senderId: 1, content: '오, 들어본 것 같아요! 거기로 가면 좋을 것 같습니다.', contentType: 'text', createdAt: '2025-08-01T10:08:00', isRead: true },
    { id: 8, senderId: 2, content: '그럼 첫날 저녁은 거기로 예약해두겠습니다. 다음날 점심은 어떤게 좋으신가요?', contentType: 'text', createdAt: '2025-08-01T10:09:00', isRead: true },
    { id: 9, senderId: 1, content: '둘째 날은 가볍게 브런치 종류면 좋을 것 같아요.', contentType: 'text', createdAt: '2025-08-01T10:12:00', isRead: true },
    { id: 10, senderId: 2, content: '압구정 로데오 쪽에 예쁜 브런치 카페들이 많습니다. 그쪽으로 코스를 짤까요?', contentType: 'text', createdAt: '2025-08-01T10:15:00', isRead: true },
    { id: 11, senderId: 1, content: '네 좋아요! 테라스 있고 사진 찍기 좋은 곳으로 부탁드려요.', contentType: 'text', createdAt: '2025-08-01T10:16:00', isRead: true },
    { id: 12, senderId: 2, content: '알겠습니다. "달마시안"이나 "꽁티드툴레아"가 인기가 많아요. 미리 예약 가능한지 확인해 보겠습니다.', contentType: 'text', createdAt: '2025-08-01T10:20:00', isRead: true },
    { id: 13, senderId: 1, content: '꽁티드툴레아 가보고 싶어요!', contentType: 'text', createdAt: '2025-08-01T10:22:00', isRead: true },
    { id: 14, senderId: 2, content: '거기가 테라스가 정말 예쁘죠. 확인해보고 내일 오전에 다시 연락드리겠습니다.', contentType: 'text', createdAt: '2025-08-01T10:25:00', isRead: true },
    
    { id: 15, senderId: 2, content: '안녕하세요! 다행히 꽁티드툴레아 오전 11시 타임 예약에 성공했습니다 🎉', contentType: 'text', createdAt: '2025-08-02T09:00:00', isRead: true },
    { id: 16, senderId: 1, content: '우와아! 너무 감사합니다 ㅠㅠ 예약 힘들다고 들었는데!!', contentType: 'text', createdAt: '2025-08-02T09:05:00', isRead: true },
    { id: 17, senderId: 2, content: '네 ㅎㅎ 운이 좋았습니다. 점심 식사 후에는 한강 산책 코스를 넣을까요, 아니면 성수동으로 넘어가서 팝업스토어 구경을 할까요?', contentType: 'text', createdAt: '2025-08-02T09:10:00', isRead: true },
    { id: 18, senderId: 1, content: '여름이라 한강은 조금 더울 것 같고 성수동 실내 쇼핑이 좋을 것 같아요.', contentType: 'text', createdAt: '2025-08-02T09:12:00', isRead: true },
    { id: 19, senderId: 2, content: '좋은 선택입니다. 요즘 성수동에 코스메틱 팝업이랑 디저트 팝업이 크게 열리고 있어요.', contentType: 'text', createdAt: '2025-08-02T09:15:00', isRead: true },
    { id: 20, senderId: 1, content: '혹시 향수 브랜드 팝업도 있나요?', contentType: 'text', createdAt: '2025-08-02T09:18:00', isRead: true },
    { id: 21, senderId: 2, content: '네, 탬버린즈 팝업 스토어가 이번 달까지 진행 중입니다! 코스에 넣어둘게요.', contentType: 'text', createdAt: '2025-08-02T09:20:00', isRead: true },
    { id: 22, senderId: 1, content: '최고네요 ㅎㅎ 혹시 가이드 비용 결제는 언제 진행하면 되나요?', contentType: 'text', createdAt: '2025-08-02T11:00:00', isRead: true },
    { id: 23, senderId: 2, content: '일정이 대략 확정되었으니 하단의 예약 신청하기 버튼을 눌러서 결제를 진행해주시면 됩니다!', contentType: 'text', createdAt: '2025-08-02T11:05:00', isRead: true },
    { id: 24, senderId: 1, content: '알겠습니다! 저녁에 퇴근하고 바로 결제할게요.', contentType: 'text', createdAt: '2025-08-02T11:06:00', isRead: true },
    
    { id: 25, senderId: 99, content: '여행자가 예약을 신청했습니다. 승인 대기 중입니다.', contentType: 'system', createdAt: '2025-08-02T19:30:00', isRead: true },
    { id: 26, senderId: 1, content: '예약금 결제 완료했습니다~', contentType: 'text', createdAt: '2025-08-02T19:31:00', isRead: true },
    { id: 27, senderId: 2, content: '확인했습니다! 바로 승인해 드릴게요.', contentType: 'text', createdAt: '2025-08-02T19:35:00', isRead: true },
    { id: 28, senderId: 99, content: '예약이 확정되었습니다! 투어 날짜를 기대해 주세요.', contentType: 'system', createdAt: '2025-08-02T19:36:00', isRead: true },
    
    { id: 29, senderId: 2, content: '자, 이제 셋째 날 일정을 좀 짜볼까요?', contentType: 'text', createdAt: '2025-08-03T14:00:00', isRead: true },
    { id: 30, senderId: 1, content: '네! 마지막 날은 비행기 시간 때문에 오후 3시쯤 일정을 마쳐야 할 것 같아요.', contentType: 'text', createdAt: '2025-08-03T14:10:00', isRead: true },
    { id: 31, senderId: 2, content: '김포공항으로 가시나요?', contentType: 'text', createdAt: '2025-08-03T14:12:00', isRead: true },
    { id: 32, senderId: 1, content: '네 맞습니다.', contentType: 'text', createdAt: '2025-08-03T14:15:00', isRead: true },
    { id: 33, senderId: 2, content: '그럼 마지막 날은 숙소가 있는 강남 인근을 가볍게 둘러보는 건 어떨까요?', contentType: 'text', createdAt: '2025-08-03T14:20:00', isRead: true },
    { id: 34, senderId: 2, content: '코엑스 별마당 도서관 둘러보시고 점심 드시는 걸 추천합니다.', contentType: 'text', createdAt: '2025-08-03T14:20:30', isRead: true },
    { id: 35, senderId: 1, content: '오 코엑스 괜찮네요! 거기서 식사까지 해결하면 짐 들고 이동 안 해도 되고 편할 것 같아요.', contentType: 'text', createdAt: '2025-08-03T14:25:00', isRead: true },
    { id: 36, senderId: 2, content: '맞습니다. 제가 코엑스 내에 짐 보관 가능한 사물함 위치도 안내해 드릴게요.', contentType: 'text', createdAt: '2025-08-03T14:30:00', isRead: true },
    { id: 37, senderId: 1, content: '정말 세심하시네요 감사합니다 ㅠㅠ', contentType: 'text', createdAt: '2025-08-03T14:35:00', isRead: true },
    
    { id: 38, senderId: 2, content: '투어 당일날 안내해 드릴 사항이 있습니다.', contentType: 'text', createdAt: '2025-08-05T09:00:00', isRead: true },
    { id: 39, senderId: 2, content: '요즘 서울 날씨가 굉장히 덥습니다. 양산이나 선크림 꼭 챙겨오시길 권장드립니다.', contentType: 'text', createdAt: '2025-08-05T09:01:00', isRead: true },
    { id: 40, senderId: 1, content: '아 맞다! 날씨가 많이 덥죠. 알려주셔서 감사합니다.', contentType: 'text', createdAt: '2025-08-05T09:10:00', isRead: true },
    { id: 41, senderId: 2, content: '그리고 편한 운동화 필수입니다. 첫날 식당 이동할 때 조금 걸어야 하거든요.', contentType: 'text', createdAt: '2025-08-05T09:15:00', isRead: true },
    { id: 42, senderId: 1, content: '알겠습니다 ㅎㅎ 신발 편한 걸로 신을게요.', contentType: 'text', createdAt: '2025-08-05T09:20:00', isRead: true },
    
    { id: 43, senderId: 2, content: '혹시 음식 알레르기나 못 드시는 음식이 있으신가요?', contentType: 'text', createdAt: '2025-08-06T15:00:00', isRead: true },
    { id: 44, senderId: 1, content: '아니요 가리는 거 없이 다 잘 먹습니다!!', contentType: 'text', createdAt: '2025-08-06T15:05:00', isRead: true },
    { id: 45, senderId: 2, content: '다행이네요. 맛집 투어 위주라 혹시나 해서 여쭤봤습니다.', contentType: 'text', createdAt: '2025-08-06T15:10:00', isRead: true },
    
    { id: 46, senderId: 2, content: '내일 뵙는 날이네요! 오후 2시에 강남역 11번 출구 앞에서 뵙겠습니다.', contentType: 'text', createdAt: '2025-08-07T18:00:00', isRead: true },
    { id: 47, senderId: 1, content: '네! 내일 뵐게요. 짐 챙기고 있습니다 ㅎㅎ', contentType: 'text', createdAt: '2025-08-07T18:30:00', isRead: true },
    
    { id: 48, senderId: 1, content: '가이드님! 저 지금 11번 출구 앞쪽이에요.', contentType: 'text', createdAt: '2025-08-08T13:50:00', isRead: true },
    { id: 49, senderId: 2, content: '아 네! 저도 방금 도착했습니다. 검은색 모자 쓰고 있습니다.', contentType: 'text', createdAt: '2025-08-08T13:51:00', isRead: true },
    { id: 50, senderId: 1, content: '앗 찾았습니다! 손 흔들게요 🙋‍♀️', contentType: 'text', createdAt: '2025-08-08T13:52:00', isRead: true },
    { id: 51, senderId: 2, content: '보이네요! 이쪽으로 오세요~', contentType: 'text', createdAt: '2025-08-08T13:53:00', isRead: false },
    { id: 52, senderId: 2, content: '길이 복잡하니 조심해서 오세요.', contentType: 'text', createdAt: '2025-08-08T13:54:00', isRead: false },
    {
      id: 'msg-agreement-1',
      senderId: 2,
      contentType: 'booking_agreement',
      createdAt: '2025-08-08T14:00:00',
      bookingData: {
        mode: 'online',
        startDate: '2025-08-01',
        endDate: '2025-08-03',
        partySize: 2,
        price: 150000,
        request: '말씀하신 대로 첫날 갤러리아 일정은 빼고 다른 코스로 조정했습니다.',
        status: 'proposed',
        itinerary: {
          1: [
            { time: '09:00', title: '압구정 갤러리아 오픈런 대기' },
            { time: '11:00', title: '가로수길' },
            { time: '13:00', title: '점심 식사 — OO식당' },
          ],
        },
      }
    }
  ],
  },
  2010: {
    id: 2010,
    brochureId: 2,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '서울 강남 현지인 투어',
    guideName: 'Tarma',
    guideProfileImage: 'https://via.placeholder.com/32',
    status: 'inquiring',
    messages: [
      {
        id: 1,
        senderId: 99,
        content: '채팅이 시작되었습니다.',
        contentType: 'system',
        createdAt: '2025-08-01T14:00:00',
        isRead: true,
      },
      {
        id: 2,
        senderId: 1,
        content: '안녕하세요, 이 날짜에 가능한가요?',
        contentType: 'text',
        createdAt: '2025-08-01T14:10:00',
        isRead: true,
      },
      {
        id: 3,
        senderId: 2,
        content: '네, 해당 날짜 가능합니다!',
        contentType: 'text',
        createdAt: '2025-08-01T14:30:00',
        isRead: true,
      }
    ]
  },
  5010: {
    id: 5010,
    brochureId: 5,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '경주 야경 워킹 투어',
    guideName: 'Hoon',
    guideProfileImage: 'https://via.placeholder.com/32',
    status: 'booked',
    messages: [
      {
        id: 1,
        senderId: 99,
        content: '예약이 확정되었습니다.',
        contentType: 'system',
        createdAt: '2025-07-26T20:00:00',
        isRead: true,
      },
      {
        id: 2,
        senderId: 1,
        content: '가족 단위로 가려고 하는데 괜찮을까요?',
        contentType: 'text',
        createdAt: '2025-07-26T21:00:00',
        isRead: true,
      },
      {
        id: 3,
        senderId: 2,
        content: '네, 가족 단위도 너무 좋습니다.',
        contentType: 'text',
        createdAt: '2025-07-26T22:30:00',
        isRead: true,
      }
    ]
  },
  3: {
    id: 3,
    brochureId: 3,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '강릉 로컬 카페 투어',
    guideName: 'June',
    guideProfileImage: 'https://via.placeholder.com/32',
    status: 'inquiring',
    messages: [
      {
        id: 1,
        senderId: 99,
        content: '채팅이 시작되었습니다.',
        contentType: 'system',
        createdAt: '2025-07-28T17:00:00',
        isRead: true,
      },
      {
        id: 2,
        senderId: 1,
        content: '안녕하세요, 2명 견적 부탁드립니다.',
        contentType: 'text',
        createdAt: '2025-07-28T17:15:00',
        isRead: true,
      },
      {
        id: 3,
        senderId: 2,
        content: '가격 견적 부탁드립니다.',
        contentType: 'text',
        createdAt: '2025-07-28T18:00:00',
        isRead: true,
      }
    ]
  },
  4: {
    id: 4,
    brochureId: 4,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '제주도 오름 트레킹',
    guideName: 'Alex',
    guideProfileImage: 'https://via.placeholder.com/32',
    status: 'booked',
    messages: [
      {
        id: 1,
        senderId: 99,
        content: '예약이 확정되었습니다.',
        contentType: 'system',
        createdAt: '2025-07-27T19:00:00',
        isRead: true,
      },
      {
        id: 2,
        senderId: 1,
        content: '집합 장소가 어디인가요?',
        contentType: 'text',
        createdAt: '2025-07-27T19:30:00',
        isRead: true,
      },
      {
        id: 3,
        senderId: 2,
        content: '내일 아침 8시에 뵙겠습니다.',
        contentType: 'text',
        createdAt: '2025-07-27T20:15:00',
        isRead: true,
      }
    ]
  },
  3010: {
    id: 3010,
    brochureId: 301,
    brochureThumbnail: 'https://images.unsplash.com/photo-1596700673412-2c0f20d6f2fb?auto=format&fit=crop&q=80&w=800',
    brochureTitle: '제주도 푸른 밤 투어 (완료)',
    guideName: 'Kim',
    guideProfileImage: 'https://via.placeholder.com/32',
    status: 'booked',
    messages: [
      {
        id: 1,
        senderId: 99,
        content: '투어가 완료되었습니다.',
        contentType: 'system',
        createdAt: '2024-05-03T18:00:00',
        isRead: true,
      },
      {
        id: 2,
        senderId: 1,
        content: '가이드님 너무 즐거웠어요!',
        contentType: 'text',
        createdAt: '2024-05-03T18:10:00',
        isRead: true,
      },
      {
        id: 3,
        senderId: 2,
        content: '저도 감사합니다. 조심히 들어가세요~',
        contentType: 'text',
        createdAt: '2024-05-03T18:15:00',
        isRead: true,
      }
    ]
  },
  4010: {
    id: 4010,
    brochureId: 401,
    brochureThumbnail: 'https://via.placeholder.com/64',
    brochureTitle: '강릉 바다 드라이브 (취소)',
    guideName: 'Lee',
    guideProfileImage: 'https://via.placeholder.com/32',
    status: 'booked',
    messages: [
      {
        id: 1,
        senderId: 99,
        content: '예약이 취소되었습니다.',
        contentType: 'system',
        createdAt: '2025-10-01T10:00:00',
        isRead: true,
      }
    ]
  },
  6010: {
    id: 6010,
    brochureId: 601,
    brochureThumbnail: '/images/busan.png',
    brochureTitle: '테스트 C (100% 환불)',
    guideName: 'Alex',
    guideProfileImage: 'https://via.placeholder.com/32',
    status: 'inquiring',
    messages: [
      {
        id: 1,
        senderId: 99,
        content: '채팅이 시작되었습니다.',
        contentType: 'system',
        createdAt: '2026-07-01T10:00:00',
        isRead: true,
      },
      {
        id: 2,
        senderId: 99,
        content: '예약이 확정되었습니다.',
        contentType: 'system',
        createdAt: '2026-07-02T10:00:00',
        isRead: true,
      },
      {
        id: 3,
        senderId: 99,
        content: '예약이 취소되었습니다 (환불 예정액: ₩300,000, 100%)',
        contentType: 'system',
        createdAt: '2026-07-14T10:00:00',
        isRead: true,
      }
    ]
  }
};

export default function ChatRoomPage(props) {
  const { id: paramId } = useParams();
  const chatId = props.chatId || paramId;
  const navigate = useNavigate();

  const room = DUMMY_ROOMS[Number(chatId)];

  // Stores
  const { user, role } = useAuthStore();
  const { openModal } = useUiStore();
  const currentUserId = user?.id || 1; // dummy current user
  const isTraveler = role === 'traveler';

  // State
  const [roomInfo, setRoomInfo] = useState(room);
  const [messages, setMessages] = useState(room?.messages || []);
  const [inputValue, setInputValue] = useState('');
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isBookingSheetOpen, setIsBookingSheetOpen] = useState(false);
  const [isScheduleProposalOpen, setIsScheduleProposalOpen] = useState(false);
  const [isHeaderItineraryOpen, setIsHeaderItineraryOpen] = useState(false);
  
  // Action Menu State (for booked status)
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const fileInputRef = useRef(null);

  // Refs
  const messagesEndRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto scroll logic
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
    setShowScrollButton(false);
  };

  useEffect(() => {
    if (room) {
      setRoomInfo(room);
      setMessages(room.messages);
      setTimeout(() => scrollToBottom(), 50);
    } else {
      setRoomInfo(undefined);
      setMessages([]);
    }
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, []);

  useEffect(() => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    
    // Auto scroll if already at bottom or if it's my message
    if (isAtBottom || messages[messages.length - 1]?.senderId === currentUserId) {
      setTimeout(scrollToBottom, 50); // slight delay to allow rendering
    } else {
      setShowScrollButton(true);
    }
  }, [messages, currentUserId]);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
    if (isAtBottom) {
      setShowScrollButton(false);
    }
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const newMessageId = Date.now();
    const newMessage = {
      id: newMessageId,
      senderId: currentUserId,
      content: inputValue,
      contentType: 'text',
      createdAt: new Date().toISOString(),
      isRead: false,
      status: 'sending' // Optimistic update
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    // Mock API success or failure
    setTimeout(() => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === newMessageId ? { ...msg, status: 'sent' } : msg
        )
      );
    }, 500);
  };

  const handleAcceptAgreement = (msgId) => {
    setMessages(prev => prev.map(msg => 
      msg.id === msgId ? { ...msg, bookingData: { ...msg.bookingData, status: 'pending_payment' } } : msg
    ));
    setRoomInfo(prev => ({ ...prev, status: 'pending_payment' }));
  };

  const handlePaymentComplete = (msgId) => {
    setMessages(prev => prev.map(msg => 
      msg.id === msgId ? { ...msg, bookingData: { ...msg.bookingData, status: 'confirmed', paid_at: new Date().toISOString() } } : msg
    ));
    setMessages(prev => [
      ...prev,
      {
        id: `msg-system-${Date.now()}`,
        contentType: 'system',
        content: '결제가 완료되어 예약이 확정되었습니다.',
        createdAt: new Date().toISOString(),
      }
    ]);
    setRoomInfo(prev => ({ ...prev, status: 'booked' }));
  };

  const handleRejectAgreement = (msgId) => {
    setMessages(prev => prev.map(msg => 
      msg.id === msgId ? { ...msg, bookingData: { ...msg.bookingData, status: 'rejected' } } : msg
    ));
  };

  const handleScheduleSubmit = (data) => {
    const newMessage = {
      id: `msg-agreement-${Date.now()}`,
      senderId: currentUserId,
      contentType: 'booking_agreement',
      createdAt: new Date().toISOString(),
      bookingData: {
        ...data,
        status: 'proposed'
      }
    };
    console.log('bookingData:', newMessage.bookingData);
    setMessages(prev => [...prev, newMessage]);
  };

  const handleBookingRequestSubmit = (data) => {
    const newMessage = {
      id: `msg-agreement-${Date.now()}`,
      senderId: currentUserId,
      contentType: 'booking_agreement',
      createdAt: new Date().toISOString(),
      bookingData: {
        ...data,
        status: 'proposed'
      }
    };
    setMessages(prev => [...prev, newMessage]);
    setIsBookingSheetOpen(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log('File selected:', file);
      // Implementation for image upload would go here
    }
    setIsActionMenuOpen(false);
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    const hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const displayHours = String(hours % 12 || 12).padStart(2, '0');
    return `${displayHours}:${minutes}`;
  };

  const formatDateDivider = (isoString) => {
    const date = new Date(isoString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `────── ${year}년 ${month}월 ${day}일 ──────`;
  };

  return (
    <div className="flex flex-col h-[100dvh] lg:h-full bg-white lg:bg-[#F9FAFB]">
      {/* 채팅방 헤더 고정 */}
      <div className="flex-shrink-0 flex flex-col bg-white border-b border-gray-200 z-10 shadow-sm">
        <div className="flex items-center justify-between px-4 lg:px-8 h-14 max-w-4xl mx-auto w-full">
          <button onClick={() => navigate('/chats')} className="p-2 -ml-2 text-gray-900 lg:hidden">
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="flex flex-col items-center lg:items-start flex-1 mx-4 lg:mx-0 lg:mr-4">
            {roomInfo ? (
              <>
                <div 
                  className="flex items-center cursor-pointer"
                  onClick={() => navigate(`/explore/${roomInfo.brochureId}`)}
                >
                  {/* <ImageWithFallback 
                    src={roomInfo.brochureThumbnail} 
                    alt="thumbnail" 
                    className="w-6 h-6 mr-1.5 lg:mr-2 rounded-full object-cover"
                  /> */}
                  <span className="text-[15px] font-semibold text-gray-900 truncate max-w-[120px] lg:max-w-[300px]">
                    {roomInfo.brochureTitle}
                  </span>
                </div>
                <span className="text-xs text-gray-500 mt-0.5 lg:ml-8">{roomInfo.guideName}</span>
              </>
            ) : (
              <span className="text-[15px] font-semibold text-gray-900">
                채팅방 없음
              </span>
            )}
          </div>

          <div className="shrink-0 flex items-center space-x-2">
            {roomInfo && (
              <>
                <button
                  onClick={() => setIsHeaderItineraryOpen(true)}
                  className="p-1 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <ClipboardList className="w-5 h-5" />
                </button>
                {roomInfo.status === 'inquiring' ? (
                  <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                    문의중
                  </span>
                ) : roomInfo.status === 'pending_payment' ? (
                  <span className="px-2 py-1 text-xs font-medium text-[#F5A623] bg-[#FFF4E0] rounded-full">
                    {isTraveler ? '결제 대기중' : '여행자 결제 대기중'}
                  </span>
                ) : (
                  <span className="px-2 py-1 text-xs font-medium text-[#B86E0A] bg-[#FFF4E0] rounded-full">
                    확정
                  </span>
                )}
              </>
            )}
          </div>
        </div>
        {isReconnecting && (
          <div className="w-full py-1 text-xs font-medium text-center text-yellow-800 bg-yellow-100">
            연결 중...
          </div>
        )}
      </div>

      {roomInfo ? (
        <>
          {/* 메시지 목록만 스크롤 */}
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="relative flex-1 overflow-y-auto bg-white lg:bg-[#F9FAFB]"
      >
        <div className="p-4 lg:px-8 lg:py-6 space-y-4 pb-4 max-w-4xl mx-auto w-full">
          {messages.map((msg, idx) => {
            const prevMsg = messages[idx - 1];
            const nextMsg = messages[idx + 1];
            
            const isDateChanged = !prevMsg || 
              new Date(prevMsg.createdAt).toDateString() !== new Date(msg.createdAt).toDateString();
              
            const isNextDateChanged = !nextMsg || 
              new Date(msg.createdAt).toDateString() !== new Date(nextMsg.createdAt).toDateString();
            
            const isMyMessage = msg.senderId === currentUserId;
            const isSystem = msg.contentType === 'system';
            
            const isLastInGroup = 
              !nextMsg || 
              nextMsg.senderId !== msg.senderId || 
              nextMsg.contentType === 'system' ||
              nextMsg.contentType === 'booking_agreement' ||
              isNextDateChanged;

            return (
              <React.Fragment key={msg.id}>
                {isDateChanged && (
                  <div className="flex justify-center my-4 text-xs text-gray-400 whitespace-pre">
                    {formatDateDivider(msg.createdAt)}
                  </div>
                )}

                {isSystem ? (
                  <div className="flex justify-center my-2">
                    <div className="px-4 py-3 text-sm italic text-[#2C2010] bg-[#F7EDD8] rounded-lg text-center whitespace-pre-wrap max-w-[85%]">
                      {msg.content}
                    </div>
                  </div>
                ) : msg.contentType === 'booking_agreement' ? (
                  <div className="flex justify-center my-3 w-full">
                    <div className="flex flex-col items-center max-w-[90%] lg:max-w-[500px]">
                      <BookingAgreementCard 
                        mode={msg.bookingData.mode}
                        startDate={msg.bookingData.startDate}
                        endDate={msg.bookingData.endDate}
                        partySize={msg.bookingData.partySize}
                        price={msg.bookingData.price}
                        request={msg.bookingData.request}
                        status={msg.bookingData.status}
                        itinerary={msg.bookingData.itinerary}
                        brochureTitle={roomInfo.brochureTitle}
                        isSender={msg.senderId === currentUserId}
                        onAccept={() => handleAcceptAgreement(msg.id)}
                        onReject={() => handleRejectAgreement(msg.id)}
                        onPaymentComplete={() => handlePaymentComplete(msg.id)}
                      />
                      <span className="text-[11px] text-gray-400 mt-2">
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>
                  </div>
                ) : isMyMessage ? (
                  <div className="flex items-end justify-end mb-2 space-x-1.5">
                    <div className="flex flex-col items-end pb-0.5 shrink-0">
                      <span className="text-xs text-gray-400 mb-0.5">
                        {msg.isRead ? '읽음' : '안읽음'}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>
                    <div className="relative max-w-[75%] lg:max-w-[500px] px-4 py-2.5 text-sm text-white bg-[#F5A623] whitespace-pre-wrap rounded-2xl rounded-br-sm shadow-sm">
                      {msg.content}
                      {msg.status === 'sending' && (
                        <span className="absolute right-0 text-[10px] text-gray-400 -bottom-4">
                          전송 중...
                        </span>
                      )}
                      {msg.status === 'failed' && (
                        <span className="absolute right-0 text-[10px] text-red-500 -bottom-4 cursor-pointer whitespace-nowrap">
                          전송 실패 · 재시도
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start mb-2 space-x-2.5">
                    {isLastInGroup ? (
                      <ImageWithFallback 
                        src={roomInfo.guideProfileImage} 
                        alt="profile" 
                        fallbackType="avatar"
                        initial={roomInfo.guideName}
                        className="w-8 h-8 rounded-full shrink-0 object-cover mt-0.5"
                      />
                    ) : (
                      <div className="w-8 h-8 shrink-0" />
                    )}
                    <div className="flex items-end space-x-1.5 max-w-[75%] lg:max-w-[500px]">
                      <div className="px-4 py-2.5 text-sm text-[#111827] bg-[#F3F4F6] whitespace-pre-wrap rounded-2xl rounded-bl-sm shadow-sm">
                        {msg.content}
                      </div>
                      <span className="text-xs text-gray-400 pb-0.5 shrink-0">
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
          <div ref={messagesEndRef} className="h-2" />
        </div>

        {/* Floating Scroll Button */}
        {showScrollButton && (
          <button 
            onClick={scrollToBottom}
            className="absolute flex items-center justify-center px-4 h-10 text-white rounded-full shadow-lg right-4 bottom-4 bg-[#F5A623] hover:bg-[#E09315] transition-colors z-10"
          >
            <span className="text-sm font-semibold">새 메시지 ↓</span>
          </button>
        )}
      </div>

      {/* 입력창 고정 */}
      <div className="flex-shrink-0 bg-white border-t border-gray-200 relative z-10 shadow-[0_-2px_10px_rgba(0,0,0,0.02)]">
        <div className="max-w-4xl mx-auto w-full relative lg:px-4">
          {/* Action Menu (Dropdown/Sheet for Booked state) */}
          {isActionMenuOpen && roomInfo.status === 'booked' && (
            <div className="absolute bottom-full left-2 mb-2 w-48 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-20">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <ImageIcon className="w-4 h-4 mr-2" />
                <span>🖼 사진 전송</span>
              </button>
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
            </div>
          )}

          <div className="flex items-end px-3 lg:px-0 py-2.5 space-x-2">
          {roomInfo.status === 'booked' && (
            <button 
              onClick={() => setIsActionMenuOpen(!isActionMenuOpen)}
              className="p-2 text-gray-500 shrink-0 hover:bg-gray-100 rounded-full transition-colors mb-0.5"
            >
              <Plus className="w-6 h-6" />
            </button>
          )}

          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="메시지를 입력하세요"
            className="flex-1 max-h-[88px] min-h-[40px] py-2.5 px-4 text-sm bg-gray-100 rounded-2xl resize-none focus:outline-none focus:ring-1 focus:ring-[#F5A623] my-0.5"
            rows={1}
            onInput={(e) => {
              e.target.style.height = 'auto';
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
          />

          <button 
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className={`p-2.5 rounded-full shrink-0 mb-0.5 transition-colors ${
              inputValue.trim() 
                ? 'bg-[#F5A623] text-white hover:bg-[#E09315]' 
                : 'bg-gray-200 text-gray-400'
            }`}
          >
            <Send className="w-5 h-5 -ml-0.5 mt-0.5" />
          </button>
        </div>

        {/* 예약 신청하기 버튼 (여행자용) */}
        {roomInfo.status === 'inquiring' && isTraveler && (
          <div className="px-4 lg:px-0 pb-4">
            <button 
              onClick={() => {
                const openSheet = () => setIsBookingSheetOpen(true);
                if (user && !user.isPhoneVerified && !useAuthStore.getState().isPhoneVerified) {
                  openModal('phoneVerification', { onVerified: openSheet });
                } else {
                  openSheet();
                }
              }}
              className="w-full py-3 text-sm font-semibold text-white bg-[#F5A623] rounded-xl hover:bg-[#E08C10] transition-colors"
            >
              예약 신청하기
            </button>
          </div>
        )}

        {/* 일정 제안하기 버튼 (가이드용) */}
        {roomInfo.status === 'inquiring' && !isTraveler && (
          <div className="px-4 lg:px-0 pb-4">
            <button 
              onClick={() => setIsScheduleProposalOpen(true)}
              className="w-full py-3 text-sm font-semibold text-white bg-[#F5A623] rounded-xl hover:bg-[#E08C10] transition-colors"
            >
              일정 제안하기
            </button>
          </div>
        )}
        </div>
      </div>

      {/* Modals & Sheets */}
      <BookingRequestSheet
        isOpen={isBookingSheetOpen}
        onClose={() => setIsBookingSheetOpen(false)}
        onSubmit={handleBookingRequestSubmit}
        onlineAvailable={true}
        offlineAvailable={true}
        onlinePrice={50000}
        offlinePrice={120000}
      />

      <ScheduleProposalSheet
        isOpen={isScheduleProposalOpen}
        onClose={() => setIsScheduleProposalOpen(false)}
        onSubmit={handleScheduleSubmit}
        initialRequest="저녁 맛집 위주로 부탁드려요"
        onlineAvailable={true}
        offlineAvailable={true}
        onlinePrice={50000}
        offlinePrice={120000}
      />

      <ItinerarySummarySheet
        isOpen={isHeaderItineraryOpen}
        onClose={() => setIsHeaderItineraryOpen(false)}
        title={roomInfo.brochureTitle}
        itinerary={dummyBrochureItinerary}
      />
        </>
      ) : (
        <div className="h-full flex flex-col items-center justify-center gap-3 px-6 pb-14 text-center">
          <MessageSquare className="text-gray-300" size={40} strokeWidth={1.5} />
          <div className="text-gray-700 font-medium">채팅방을 찾을 수 없습니다</div>
          <div className="text-sm text-gray-400">삭제되었거나 접근할 수 없는 채팅방입니다.</div>
          <button 
            onClick={() => navigate('/chats')}
            className="mt-2 px-4 py-2 text-sm font-medium text-white bg-[#F5A623] rounded-lg hover:bg-[#E09315] transition-colors lg:hidden"
          >
            메시지 목록으로 돌아가기
          </button>
        </div>
      )}
    </div>
  );
}
