import { create } from 'zustand';

export const useUiStore = create((set) => ({
  isLoading: false,
  modal: { isOpen: false, type: null, data: null },
  toast: { isVisible: false, message: '', type: null },
  noticeSeen: { chat: false, brochure: false, plan: false },

  setLoading: (isLoading) => set({ isLoading }),
  openModal: (type, data = null) => set({ modal: { isOpen: true, type, data } }),
  closeModal: () => set({ modal: { isOpen: false, type: null, data: null } }),
  showToast: (message, type = 'info') => set({ toast: { isVisible: true, message, type } }),
  hideToast: () => set((state) => ({ toast: { ...state.toast, isVisible: false } })),
  markNoticeSeen: (key) => set((state) => ({ noticeSeen: { ...state.noticeSeen, [key]: true } })),
}));
