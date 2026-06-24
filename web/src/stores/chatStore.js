import { create } from 'zustand';

export const useChatStore = create((set) => ({
  chatList: [],
  unreadCount: 0,
  activeChatId: null,

  setChatList: (chatList) => set({ chatList }),
  setUnreadCount: (unreadCount) => set({ unreadCount }),
  setActiveChatId: (activeChatId) => set({ activeChatId }),
}));
