const getRelativeDateString = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const MOCK_BOOKINGS = [
  {
    id: 10,
    chatId: 1010,
    brochureThumbnail: '/images/busan.png',
    brochureTitle: '부산 해운대 맛집 투어 (대기중)',
    guideName: 'Mia',
    travelerName: '이나라',
    mode: 'offline',
    status: 'pending',
    startDate: '2025-09-10',
    endDate: '2025-09-12',
    price: 60000,
    itinerary: { 
      1: [{ time: '10:00', title: '예약 확인 대기중' }], 
      2: [{ time: '10:00', title: '예약 대기' }], 
      3: [{ time: '10:00', title: '예약 대기' }] 
    }
  },
  {
    id: 20,
    chatId: 2010,
    brochureThumbnail: '/images/seoul.png',
    brochureTitle: '서울 강남 현지인 투어 (확정)',
    guideName: 'Tarma',
    travelerName: '김여행',
    mode: 'online',
    status: 'confirmed',
    startDate: '2026-07-05',
    endDate: '2026-07-07',
    price: 45000,
    itinerary: { 
      1: [{ time: '10:00', title: '확정된 일정 시작' }], 
      2: [{ time: '12:00', title: '중식' }], 
      3: [{ time: '15:00', title: '투어 종료' }] 
    }
  },
  {
    id: 30,
    chatId: 3010,
    brochureThumbnail: 'https://images.unsplash.com/photo-1596700673412-2c0f20d6f2fb?auto=format&fit=crop&q=80&w=800',
    brochureTitle: '제주도 푸른 밤 투어 (완료)',
    guideName: 'Kim',
    travelerName: '박투어',
    mode: 'offline',
    status: 'completed',
    startDate: '2024-05-01',
    endDate: '2024-05-03',
    price: 80000,
    brochureReviewStatus: 'none',
    guideReviewStatus: 'none',
    itinerary: { 
      1: [{ time: '09:00', title: '제주 공항 미팅' }], 
      2: [{ time: '13:00', title: '성산 일출봉' }], 
      3: [{ time: '18:00', title: '투어 종료 및 해산' }] 
    }
  },
  {
    id: 40,
    chatId: 4010,
    brochureThumbnail: 'https://via.placeholder.com/64',
    brochureTitle: '강릉 바다 드라이브 (취소)',
    guideName: 'Lee',
    travelerName: '최취소',
    mode: 'offline',
    status: 'cancelled',
    startDate: '2025-10-01',
    endDate: '2025-10-02',
    price: 50000,
    itinerary: { 
      1: [{ time: '-', title: '취소된 예약입니다.' }], 
      2: [{ time: '-', title: '취소된 예약입니다.' }] 
    }
  },
  {
    id: 50,
    chatId: 5010,
    brochureThumbnail: 'https://via.placeholder.com/48',
    brochureTitle: '경주 야경 워킹 투어',
    guideName: 'Hoon',
    travelerName: '김여행',
    mode: 'offline',
    status: 'confirmed',
    startDate: getRelativeDateString(-5),
    endDate: getRelativeDateString(-3),
    price: 55000,
    itinerary: {
      1: [{ time: '10:00', title: '불국사 방문' }],
      2: [{ time: '18:00', title: '동궁과 월지 야경' }]
    }
  },
  {
    id: 60,
    chatId: 6010,
    brochureThumbnail: '/images/busan.png',
    brochureTitle: '테스트 C (100% 환불)',
    guideName: 'Alex',
    travelerName: '김테스트',
    mode: 'offline',
    status: 'confirmed',
    startDate: '2026-07-25',
    endDate: '2026-07-27',
    price: 300000,
    itinerary: { 
      1: [{ time: '10:00', title: '시나리오 C 확인용' }] 
    }
  },
  {
    id: 70,
    chatId: 7010,
    brochureThumbnail: '/images/seoul.png',
    brochureTitle: '테스트 D (50% 환불, 반올림)',
    guideName: 'Alex',
    travelerName: '이테스트',
    mode: 'offline',
    status: 'confirmed',
    startDate: '2026-07-16',
    endDate: '2026-07-17',
    price: 175000,
    itinerary: { 
      1: [{ time: '10:00', title: '시나리오 D 확인용' }] 
    }
  },
  {
    id: 80,
    chatId: 8010,
    brochureThumbnail: 'https://images.unsplash.com/photo-1596700673412-2c0f20d6f2fb?auto=format&fit=crop&q=80&w=800',
    brochureTitle: '테스트 E (당일 비활성화)',
    guideName: 'Alex',
    travelerName: '박테스트',
    mode: 'offline',
    status: 'confirmed',
    startDate: '2026-07-14',
    endDate: '2026-07-15',
    price: 150000,
    itinerary: { 
      1: [{ time: '10:00', title: '시나리오 E 확인용' }] 
    }
  },
];

export const getBookingsList = () => {
  // 나중에 API 교체를 위해 분리된 함수.
  // 이 단계에서는 필터링 등의 로직을 컴포넌트 쪽에서 한다고 가정하고 전체 반환
  return MOCK_BOOKINGS;
};

export const getBookingDetail = (id) => {
  return MOCK_BOOKINGS.find(b => b.id === Number(id)) || MOCK_BOOKINGS[0];
};
