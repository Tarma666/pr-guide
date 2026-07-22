import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useChatStore } from '../../stores/chatStore';
import { usePlanStore } from '../../stores/usePlanStore';
import { useUiStore } from '../../stores/uiStore';
import { ChevronLeft, Send, Plus, Image as ImageIcon, ClipboardList, MessageSquare } from 'lucide-react';
import ImageWithFallback from '../../components/common/ImageWithFallback';

import BookingRequestSheet from '../../components/features/chat/BookingRequestSheet';
import BookingAgreementCard from '../../components/features/chat/BookingAgreementCard';
import ScheduleProposalSheet from '../../components/features/chat/ScheduleProposalSheet';
import ItinerarySummarySheet from '../../components/features/chat/ItinerarySummarySheet';
import { canOfferOffline } from '../../utils/guideLicense';
import GuideLicenseBadge from '../../components/features/guide/GuideLicenseBadge';
import { detectProhibited } from '../../utils/ugcGuard';

const dummyBrochureItinerary = {
  1: [
    // 배제: 오픈런 대기(대리 줄서기) 제거 -> 일반 투어
    { time: '09:00', title: '압구정 갤러리아 명품관 투어' },
    { time: '11:00', title: '가로수길' },
    { time: '13:00', title: '점심 식사 — OO식당' },
  ],
  2: [
    { time: '10:00', title: '북촌 한옥마을' },
    { time: '14:00', title: '인사동 거리 투어' },
  ],
};
export default function ChatRoomPage(props) {
  const { id: paramId } = useParams();
  const chatId = props.chatId || paramId;
  const navigate = useNavigate();

  const chatRooms = useChatStore(state => state.chatRooms);
  const room = chatRooms[chatId];

  console.log('[진단] ChatRoomPage 조회', {
    'URL/props로 받은 chatId': chatId,
    'chatId의 타입': typeof chatId,
    'chatStore에 있는 전체 chatRooms 키 목록': Object.keys(useChatStore.getState().chatRooms),
    '조회 결과(있으면 객체, 없으면 undefined)': useChatStore.getState().chatRooms[chatId],
  });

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
  const [showUgcBanner, setShowUgcBanner] = useState(true);
  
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

    const executeSend = () => {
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

    const r = detectProhibited(inputValue);
    if (r.matched) {
      console.warn('[UGC-Guard]', { surface: 'chat', category: r.category, keyword: r.keyword });
      openModal('confirm', {
        title: '요청 내용 확인',
        message: '대리구매·줄서기 대행 등 심부름/대행은 나란이 서비스 범위가 아니에요. 계속 진행하시겠어요?',
        confirmLabel: '계속 진행',
        cancelLabel: '취소',
        onConfirm: executeSend,
      });
    } else {
      executeSend();
    }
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

    // 플랜 연동: 플랜에서 시작된 채팅이라면 플랜 자동 마감 처리
    const plans = usePlanStore.getState().plans;
    let foundPlanId = null;

    for (const p of plans) {
      const matchedApp = p.applications.find(app => String(app.chatId) === String(chatId));
      if (matchedApp) {
        foundPlanId = p.id;
        break;
      }
    }

    if (foundPlanId) {
      console.log(`플랜 연동 확인: 찾음 (planId: ${foundPlanId})`);
      usePlanStore.getState().closePlanAuto(foundPlanId);
    } else {
      console.log('플랜 연동 확인: 못찾음 (일반 브로셔 예약)');
    }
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
                  onClick={() => roomInfo.brochureId && navigate(`/explore/${roomInfo.brochureId}`)}
                >
                  {/* <ImageWithFallback 
                    src={roomInfo.brochureThumbnail} 
                    alt="thumbnail" 
                    className="w-6 h-6 mr-1.5 lg:mr-2 rounded-full object-cover"
                  /> */}
                  <span className="text-[15px] font-semibold text-gray-900 truncate max-w-[120px] lg:max-w-[300px]">
                    {roomInfo.brochureTitle || '플랜 문의'}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5 lg:ml-8">
                  <span className="text-xs text-gray-500">{roomInfo.guideName}</span>
                  {isTraveler && <GuideLicenseBadge userId={roomInfo.guideId} className="scale-90 origin-left" />}
                </div>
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
                <button
                  onClick={() => openModal('report', { subjectType: 'chat', subjectId: chatId })}
                  className="text-xs text-gray-400 hover:text-red-500 underline px-1 py-1 transition-colors"
                >
                  신고
                </button>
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
          {showUgcBanner && (
            <div className="bg-[#FFF4E0] border-b border-[#FFE0B2] px-4 py-2.5 flex items-center justify-between text-xs text-[#E08C10] shrink-0">
              <span>가이드에게 대리구매·줄서기 대행 등 심부름/대행은 요청할 수 없어요. 나란이는 현지 경험·안내를 연결하는 서비스예요.</span>
              <button 
                onClick={() => setShowUgcBanner(false)} 
                className="ml-2 text-[#E08C10] hover:text-[#B36B00] font-bold px-1"
              >
                ✕
              </button>
            </div>
          )}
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

              {/* GUARD: 여행 중 오프라인 전환 기능을 신설할 때 반드시 canOfferOffline(guide) 통과자만 노출/실행할 것 (무자격 대면 안내 누수 방지) */}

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
