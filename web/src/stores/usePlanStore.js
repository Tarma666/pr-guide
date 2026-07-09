import { create } from 'zustand';

export const usePlanStore = create((set, get) => ({
  plans: [
    {
      id: 1,
      travelerId: 101,
      travelerName: '여행자1',
      region: '서울 강남구',
      dateStart: '2026-08-10',
      dateEnd: '2026-08-12',
      headcount: 2,
      budgetMin: 150000,
      budgetMax: 250000,
      content: '로컬 맛집 위주로 2박3일 자유여행 원해요. 영어 가능하신 분이면 좋겠어요.',
      status: 'open',
      createdAt: '2026-07-01T00:00:00Z',
      closedAt: null,
      applications: [
        {
          id: 1,
          guideId: 5,
          guideName: '김타르마',
          guideProfileImage: 'https://via.placeholder.com/40',
          price: 200000,
          comment: '베트남 로컬 맛집 투어 3년차입니다.',
          scheduleProposal: '1일차 저녁 로컬 맛집, 2일차 새벽시장',
          status: 'applied',
          chatId: null,
          createdAt: '2026-07-02T00:00:00Z',
          updatedAt: '2026-07-02T00:00:00Z',
        },
      ],
    },
    {
      id: 2,
      travelerId: 102,
      travelerName: '여행자2',
      region: '부산 해운대',
      dateStart: '2026-09-01',
      dateEnd: '2026-09-05',
      headcount: 4,
      budgetMin: 300000,
      budgetMax: 500000,
      content: '가족 여행입니다. 해안가 드라이브 코스와 해산물 맛집 위주로 짜주세요.',
      status: 'open',
      createdAt: '2026-07-05T10:00:00Z',
      closedAt: null,
      applications: [],
    },
    {
      id: 3,
      travelerId: 103,
      travelerName: '여행자3',
      region: '제주 애월',
      dateStart: '2026-07-20',
      dateEnd: '2026-07-22',
      headcount: 1,
      budgetMin: 100000,
      budgetMax: 150000,
      content: '혼자 가는 힐링 여행입니다. 조용한 카페와 오름 추천 부탁드려요.',
      status: 'closed_manual',
      createdAt: '2026-06-15T00:00:00Z',
      closedAt: '2026-07-08T12:00:00Z',
      applications: [
        {
          id: 2,
          guideId: 8,
          guideName: '제주도민',
          guideProfileImage: 'https://via.placeholder.com/40',
          price: 130000,
          comment: '조용한 숨은 명소들을 잘 알고 있습니다.',
          scheduleProposal: '1일차: 새별오름, 2일차: 한담해안산책로',
          status: 'applied',
          chatId: null,
          createdAt: '2026-06-16T09:00:00Z',
          updatedAt: '2026-06-16T09:00:00Z',
        }
      ],
    },
    {
      id: 4,
      travelerId: 104,
      travelerName: '여행자4',
      region: '경주',
      dateStart: '2026-10-10',
      dateEnd: '2026-10-11',
      headcount: 3,
      budgetMin: 200000,
      budgetMax: 300000,
      content: '역사 탐방 겸 사진 찍기 좋은 곳으로 가고 싶습니다.',
      status: 'closed_matched',
      createdAt: '2026-05-01T00:00:00Z',
      closedAt: '2026-05-10T00:00:00Z',
      applications: [
        {
          id: 3,
          guideId: 12,
          guideName: '이경주',
          guideProfileImage: 'https://via.placeholder.com/40',
          price: 250000,
          comment: '경주 토박이 역사 가이드입니다. 야경 코스도 준비되어 있습니다.',
          scheduleProposal: '1일차: 동궁과 월지 야경, 2일차: 불국사 및 황리단길',
          status: 'accepted',
          chatId: 501,
          createdAt: '2026-05-02T14:00:00Z',
          updatedAt: '2026-05-05T10:00:00Z',
        }
      ],
    },
  ],

  createPlan: (planData) => {
    console.log('플랜 등록:', planData);
    set((state) => ({
      plans: [
        ...state.plans,
        {
          ...planData,
          id: Date.now(),
          status: 'open',
          applications: [],
          createdAt: new Date().toISOString(),
          closedAt: null,
        },
      ],
    }));
  },

  applyToPlan: (planId, guideId, applicationData) => {
    console.log('플랜 지원:', planId, guideId, applicationData);
    set((state) => ({
      plans: state.plans.map((plan) => {
        if (plan.id !== planId) return plan;
        const existingIndex = plan.applications.findIndex((a) => a.guideId === guideId);
        if (existingIndex >= 0) {
          const updated = [...plan.applications];
          updated[existingIndex] = {
            ...updated[existingIndex],
            ...applicationData,
            updatedAt: new Date().toISOString(),
          };
          return { ...plan, applications: updated };
        }
        return {
          ...plan,
          applications: [
            ...plan.applications,
            {
              id: Date.now(),
              guideId,
              ...applicationData,
              status: 'applied',
              chatId: null,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        };
      }),
    }));
  },

  startChatWithApplicant: (planId, applicationId) => {
    console.log('채팅 시작:', planId, applicationId);
    // TODO: 실제 채팅방 생성/재사용 로직은 chat 관련 스토어와 연동 필요
  },

  closePlanManually: (planId) => {
    console.log('플랜 수동 마감:', planId);
    set((state) => ({
      plans: state.plans.map((plan) =>
        plan.id === planId
          ? { ...plan, status: 'closed_manual', closedAt: new Date().toISOString() }
          : plan
      ),
    }));
  },
}));
