import { create } from 'zustand';
import { DUMMY_PLANS } from '../mocks/plansData';
import { useChatStore } from './chatStore';

export const usePlanStore = create((set, get) => ({
  plans: DUMMY_PLANS,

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

  updatePlan: (planId, updatedFields) => {
    console.log('플랜 수정:', planId, updatedFields);
    set((state) => ({
      plans: state.plans.map((plan) =>
        plan.id === planId ? { ...plan, ...updatedFields, updatedAt: new Date().toISOString() } : plan
      ),
    }));
  },

  applyToPlan: (planId, guideId, applicationData) => {
    const plans = get().plans;
    console.log('[진단] applyToPlan 호출', {
      planId, guideId,
      '기존 지원 건 존재 여부': plans.find(p => p.id === planId)?.applications.find(a => a.guideId === guideId) ? true : false,
      '기존 status': plans.find(p => p.id === planId)?.applications.find(a => a.guideId === guideId)?.status,
    });
    console.log('플랜 지원:', planId, guideId, applicationData);
    set((state) => ({
      plans: state.plans.map((plan) => {
        if (plan.id !== planId) return plan;
        const existingIndex = plan.applications.findIndex((a) => a.guideId === guideId);
        if (existingIndex >= 0) {
          const updated = [...plan.applications];
          const oldStatus = updated[existingIndex].status;
          updated[existingIndex] = {
            ...updated[existingIndex],
            ...applicationData,
            status: oldStatus === 'chat_started' ? 'chat_started' : 'applied',
            chatId: oldStatus === 'chat_started' ? updated[existingIndex].chatId : null,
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

  startChatWithApplicant: (planId, applicationId, navigate) => {
    console.log('[진단] startChatWithApplicant 호출', {
      planId,
      applicationId,
    });
    let targetChatId = null;

    set((state) => {
      const plan = state.plans.find(p => p.id === planId);
      if (!plan) return state;

      const app = plan.applications.find(a => a.id === applicationId);
      if (!app) return state;

      console.log('[진단] startChatWithApplicant 호출', {
        planId,
        applicationId,
        '기존 chatId 존재 여부': app.chatId,
        '기존 chatId 값': app.chatId,
      });

      if (app.chatId) {
        targetChatId = app.chatId;
        return state;
      }

      console.log('[진단] 신규 생성 분기로 진입함 — 이미 chatId가 있었는데도 재사용 안 하고 새로 만드는 중인지 확인');
      // 신규 채팅방 생성 (brochure_id: null)
      targetChatId = `chat_${Date.now()}`;
      
      const summary = {
        id: targetChatId,
        brochureThumbnail: null,
        brochureTitle: null,
        planId: plan.id,
        guideName: app.guideName,
        lastMessage: '채팅이 시작되었습니다.',
        lastMessageAt: new Date().toISOString(),
        unreadCount: 0,
        status: 'inquiring',
      };

      const detail = {
        id: targetChatId,
        brochureId: null,
        brochureThumbnail: null,
        brochureTitle: null,
        planId: plan.id,
        guideName: app.guideName,
        guideProfileImage: app.guideProfileImage,
        status: 'inquiring',
        messages: [
          {
            id: 1,
            senderId: 99,
            content: `채팅이 시작되었습니다.\n여행 날짜: ${plan.dateStart} ~ ${plan.dateEnd}\n인원: ${plan.headcount}명\n요청사항: ${plan.content}`,
            contentType: 'system',
            createdAt: new Date().toISOString(),
            isRead: true,
          }
        ]
      };

      useChatStore.getState().addChat(summary, detail);

      const updatedPlans = state.plans.map(p => {
        if (p.id !== planId) return p;
        return {
          ...p,
          applications: p.applications.map(a => 
            a.id === applicationId ? { ...a, chatId: targetChatId, status: 'chat_started', updatedAt: new Date().toISOString() } : a
          )
        };
      });
      return { plans: updatedPlans };
    });

    if (navigate && targetChatId) {
      navigate(`/chats/${targetChatId}`);
    }
  },

  closePlanAuto: (planId) => {
    console.log('플랜 자동 마감:', planId);
    set((state) => ({
      plans: state.plans.map((plan) =>
        plan.id === planId
          ? { ...plan, status: 'closed_matched', closedAt: new Date().toISOString() }
          : plan
      ),
    }));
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

  rejectApplication: (planId, applicationId) => {
    console.log('제안 거절:', planId, applicationId);
    set((state) => ({
      plans: state.plans.map((plan) => {
        if (plan.id !== planId) return plan;
        return {
          ...plan,
          applications: plan.applications.map((app) =>
            app.id === applicationId ? { ...app, status: 'rejected' } : app
          ),
        };
      }),
    }));
  },

  withdrawApplication: (planId, applicationId) => {
    console.log('지원 철회:', planId, applicationId);
    set((state) => ({
      plans: state.plans.map((plan) => {
        if (plan.id !== planId) return plan;
        return {
          ...plan,
          applications: plan.applications.map((app) =>
            app.id === applicationId ? { ...app, status: 'withdrawn', updatedAt: new Date().toISOString() } : app
          ),
        };
      }),
    }));
  },
}));
