import { usePlanStore } from './src/stores/usePlanStore.js';
const store = usePlanStore.getState();
store.applyToPlan(1, undefined, { price: 250000, scheduleProposal: '테스트 일정', comment: '테스트 코멘트' });
