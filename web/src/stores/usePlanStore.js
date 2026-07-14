import { create } from 'zustand';
import { DUMMY_PLANS } from '../mocks/plansData';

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
