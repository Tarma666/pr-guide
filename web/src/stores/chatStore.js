import { create } from 'zustand';

export const dummyBrochureItinerary = {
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

const DUMMY_CHATS = [
  { id: 1, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '서울 강남 현지인 투어', guideName: 'Tarma', lastMessage: '길이 복잡하니 조심해서 오세요.', lastMessageAt: '2025-08-08T13:54:00', unreadCount: 2, status: 'inquiring' },
  { id: 2, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '성수동 카페 핫플 투어', guideName: 'Mina', lastMessage: '네, 내일 뵙겠습니다!', lastMessageAt: '2025-08-05T10:00:00', unreadCount: 0, status: 'booked' },
  { id: 2010, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '서울 강남 현지인 투어', guideName: 'Tarma', lastMessage: '네, 해당 날짜 가능합니다!', lastMessageAt: '2025-08-01T14:30:00', unreadCount: 2, status: 'inquiring' },
  { id: 1010, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '부산 해운대 맛집 투어', guideName: 'Mia', lastMessage: '예약이 확정되었습니다.', lastMessageAt: '2025-07-30T09:00:00', unreadCount: 0, status: 'booked', isSystem: true },
  { id: 3, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '강릉 로컬 카페 투어', guideName: 'June', lastMessage: '가격 견적 부탁드립니다.', lastMessageAt: '2025-07-28T18:00:00', unreadCount: 0, status: 'inquiring' },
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
  // 배제: 대리구매/대리예매 소지 문구 -> 정상 투어 대화로 순화
  { id: 19, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '광주 송정역 시장 투어', guideName: 'Market', lastMessage: '송정역 도착 동선 안내드릴게요', lastMessageAt: '2025-07-13T10:40:00', unreadCount: 0, status: 'booked' },
  // 배제: 대리구매/대리예매 소지 문구 -> 정상 투어 대화로 순화
  { id: 20, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '대전 성심당 빵지순례', guideName: 'Bread', lastMessage: '성심당 방문 코스에 넣어주세요', lastMessageAt: '2025-07-12T15:05:00', unreadCount: 2, status: 'inquiring' },
  { id: 21, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '군산 근대문화역사 투어', guideName: 'History', lastMessage: '코스 요약본 보내드립니다.', lastMessageAt: '2025-07-11T12:00:00', unreadCount: 0, status: 'booked' },
  { id: 22, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '울릉도 독도 탐방', guideName: 'Island', lastMessage: '배편 결항으로 취소되었습니다.', lastMessageAt: '2025-07-10T09:00:00', unreadCount: 0, status: 'booked', isSystem: true },
  { id: 23, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '제주 우도 스쿠터 투어', guideName: 'Rider', lastMessage: '면허증 꼭 챙겨오세요!', lastMessageAt: '2025-07-09T17:20:00', unreadCount: 1, status: 'booked' },
  { id: 3010, brochureThumbnail: 'https://images.unsplash.com/photo-1596700673412-2c0f20d6f2fb?auto=format&fit=crop&q=80&w=800', brochureTitle: '제주도 푸른 밤 투어 (완료)', guideName: 'Kim', lastMessage: '투어가 완료되었습니다.', lastMessageAt: '2024-05-03T18:00:00', unreadCount: 0, status: 'booked', isSystem: true },
  { id: 4010, brochureThumbnail: 'https://via.placeholder.com/64', brochureTitle: '강릉 바다 드라이브 (취소)', guideName: 'Lee', lastMessage: '취소된 예약입니다.', lastMessageAt: '2025-10-01T10:00:00', unreadCount: 0, status: 'booked', isSystem: true },
  { id: 901, brochureThumbnail: null, brochureTitle: null, planId: 12, guideName: '김타르마', lastMessage: '채팅이 시작되었습니다.', lastMessageAt: '2026-07-15T09:00:00', unreadCount: 0, status: 'inquiring' },
  // 검증용 - C1 배지, 검증 후 정리
  { id: 992, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '가이드D 투어', guideName: '가이드D', guideId: 204, lastMessage: '안녕하세요', lastMessageAt: '2026-07-20T10:00:00', unreadCount: 0, status: 'inquiring' }
];

const DUMMY_ROOMS = {
  1: {
    id: 1, brochureId: 1, brochureThumbnail: 'https://via.placeholder.com/32', brochureTitle: '서울 강남 현지인 투어', guideName: 'Tarma', guideProfileImage: 'https://via.placeholder.com/32', status: 'inquiring',
    messages: [
      { id: 1, senderId: 99, content: '채팅이 시작되었습니다.\n여행 날짜: 2025.08.01 ~ 08.03\n인원: 2명\n요청사항: 저녁 맛집 위주로 부탁드려요', contentType: 'system', createdAt: '2025-08-01T10:00:00', isRead: true },
      { id: 2, senderId: 1, content: '안녕하세요! 해당 날짜 가능한가요?', contentType: 'text', createdAt: '2025-08-01T10:01:00', isRead: true },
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
        id: 'msg-agreement-1', senderId: 2, contentType: 'booking_agreement', createdAt: '2025-08-08T14:00:00',
        bookingData: {
          mode: 'online', startDate: '2025-08-01', endDate: '2025-08-03', partySize: 2, price: 150000,
          request: '말씀하신 대로 첫날 갤러리아 일정은 빼고 다른 코스로 조정했습니다.', status: 'proposed',
          itinerary: { 1: [{ time: '09:00', title: '압구정 갤러리아 명품관 투어' }, { time: '11:00', title: '가로수길' }, { time: '13:00', title: '점심 식사 — OO식당' }] }
        }
      }
    ]
  },
  2010: {
    id: 2010, brochureId: 2, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '서울 강남 현지인 투어', guideName: 'Tarma', guideProfileImage: 'https://via.placeholder.com/32', status: 'inquiring',
    messages: [
      { id: 1, senderId: 99, content: '채팅이 시작되었습니다.', contentType: 'system', createdAt: '2025-08-01T14:00:00', isRead: true },
      { id: 2, senderId: 1, content: '안녕하세요, 이 날짜에 가능한가요?', contentType: 'text', createdAt: '2025-08-01T14:10:00', isRead: true },
      { id: 3, senderId: 2, content: '네, 해당 날짜 가능합니다!', contentType: 'text', createdAt: '2025-08-01T14:30:00', isRead: true }
    ]
  },
  5010: {
    id: 5010, brochureId: 5, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '경주 야경 워킹 투어', guideName: 'Hoon', guideProfileImage: 'https://via.placeholder.com/32', status: 'booked',
    messages: [
      { id: 1, senderId: 99, content: '예약이 확정되었습니다.', contentType: 'system', createdAt: '2025-07-26T20:00:00', isRead: true },
      { id: 2, senderId: 1, content: '가족 단위로 가려고 하는데 괜찮을까요?', contentType: 'text', createdAt: '2025-07-26T21:00:00', isRead: true },
      { id: 3, senderId: 2, content: '네, 가족 단위도 너무 좋습니다.', contentType: 'text', createdAt: '2025-07-26T22:30:00', isRead: true }
    ]
  },
  3: {
    id: 3, brochureId: 3, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '강릉 로컬 카페 투어', guideName: 'June', guideProfileImage: 'https://via.placeholder.com/32', status: 'inquiring',
    messages: [
      { id: 1, senderId: 99, content: '채팅이 시작되었습니다.', contentType: 'system', createdAt: '2025-07-28T17:00:00', isRead: true },
      { id: 2, senderId: 1, content: '안녕하세요, 2명 견적 부탁드립니다.', contentType: 'text', createdAt: '2025-07-28T17:15:00', isRead: true },
      { id: 3, senderId: 2, content: '가격 견적 부탁드립니다.', contentType: 'text', createdAt: '2025-07-28T18:00:00', isRead: true }
    ]
  },
  4: {
    id: 4, brochureId: 4, brochureThumbnail: 'https://via.placeholder.com/48', brochureTitle: '제주도 오름 트레킹', guideName: 'Alex', guideProfileImage: 'https://via.placeholder.com/32', status: 'booked',
    messages: [
      { id: 1, senderId: 99, content: '예약이 확정되었습니다.', contentType: 'system', createdAt: '2025-07-27T19:00:00', isRead: true },
      { id: 2, senderId: 1, content: '집합 장소가 어디인가요?', contentType: 'text', createdAt: '2025-07-27T19:30:00', isRead: true },
      { id: 3, senderId: 2, content: '내일 아침 8시에 뵙겠습니다.', contentType: 'text', createdAt: '2025-07-27T20:15:00', isRead: true }
    ]
  },
  3010: {
    id: 3010, brochureId: 301, brochureThumbnail: 'https://images.unsplash.com/photo-1596700673412-2c0f20d6f2fb?auto=format&fit=crop&q=80&w=800', brochureTitle: '제주도 푸른 밤 투어 (완료)', guideName: 'Kim', guideProfileImage: 'https://via.placeholder.com/32', status: 'booked',
    messages: [
      { id: 1, senderId: 99, content: '투어가 완료되었습니다.', contentType: 'system', createdAt: '2024-05-03T18:00:00', isRead: true },
      { id: 2, senderId: 1, content: '가이드님 너무 즐거웠어요!', contentType: 'text', createdAt: '2024-05-03T18:10:00', isRead: true },
      { id: 3, senderId: 2, content: '저도 감사합니다. 조심히 들어가세요~', contentType: 'text', createdAt: '2024-05-03T18:15:00', isRead: true }
    ]
  },
  4010: {
    id: 4010, brochureId: 401, brochureThumbnail: 'https://via.placeholder.com/64', brochureTitle: '강릉 바다 드라이브 (취소)', guideName: 'Lee', guideProfileImage: 'https://via.placeholder.com/32', status: 'booked',
    messages: [
      { id: 1, senderId: 99, content: '예약이 취소되었습니다.', contentType: 'system', createdAt: '2025-10-01T10:00:00', isRead: true }
    ]
  },
  6010: {
    id: 6010, brochureId: 601, brochureThumbnail: '/images/busan.png', brochureTitle: '테스트 C (100% 환불)', guideName: 'Alex', guideProfileImage: 'https://via.placeholder.com/32', status: 'inquiring',
    messages: [
      { id: 1, senderId: 99, content: '채팅이 시작되었습니다.', contentType: 'system', createdAt: '2026-07-01T10:00:00', isRead: true },
      { id: 2, senderId: 99, content: '예약이 확정되었습니다.', contentType: 'system', createdAt: '2026-07-02T10:00:00', isRead: true },
      { id: 3, senderId: 99, content: '예약이 취소되었습니다 (환불 예정액: ₩300,000, 100%)', contentType: 'system', createdAt: '2026-07-14T10:00:00', isRead: true }
    ]
  },
  901: {
    id: 901, brochureId: null, brochureThumbnail: null, brochureTitle: null, planId: 12, guideName: '김타르마', guideProfileImage: 'https://via.placeholder.com/32', status: 'inquiring',
    messages: [
      { id: 1, senderId: 99, content: '채팅이 시작되었습니다.\n여행 날짜: 2026.09.01 ~ 09.03\n인원: 2명\n요청사항: 검증용 플랜C — closePlanAuto 실연동 확인용, 이미 채팅 시작된 상태로 세팅', contentType: 'system', createdAt: '2026-07-15T09:00:00', isRead: true },
    ],
  },
  // 검증용 - C1 배지, 검증 후 정리
  992: {
    id: 992, brochureId: 991, brochureThumbnail: 'https://via.placeholder.com/32', brochureTitle: '가이드D 투어', guideName: '가이드D', guideId: 204, guideProfileImage: 'https://via.placeholder.com/32', status: 'inquiring',
    messages: [
      { id: 1, senderId: 204, content: '안녕하세요', contentType: 'text', createdAt: '2026-07-20T10:00:00', isRead: true }
    ]
  }
};

export const useChatStore = create((set, get) => ({
  chatList: DUMMY_CHATS,
  chatRooms: DUMMY_ROOMS,
  unreadCount: 0,
  activeChatId: null,

  setChatList: (chatList) => set({ chatList }),
  setUnreadCount: (unreadCount) => set({ unreadCount }),
  setActiveChatId: (activeChatId) => set({ activeChatId }),
  
  addChat: (newChatSummary, newChatRoomDetail) => {
    console.log('[진단] addChat 호출됨', {
      '전달받은 summary.id': newChatSummary?.id,
      '전달받은 detail.id': newChatRoomDetail?.id,
      'summary.id와 detail.id 일치 여부': newChatSummary?.id === newChatRoomDetail?.id,
    });
    set((state) => ({
      chatList: [newChatSummary, ...state.chatList],
      chatRooms: { ...state.chatRooms, [newChatRoomDetail.id]: newChatRoomDetail }
    }));
    console.log('[진단] addChat 실행 후 스토어 상태', {
      'chatList 길이': get().chatList.length,
      'chatRooms 키 목록': Object.keys(get().chatRooms),
      '방금 추가된 chatRooms 키 존재 여부': get().chatRooms.hasOwnProperty(newChatRoomDetail?.id),
    });
  },
}));
