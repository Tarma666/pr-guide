import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: { id: 1, name: '김여행' },
  role: 'traveler',
  isLoggedIn: true,

  setUser: (user) => set({ user }),
  setRole: (role) => set({ role }),
  setIsLoggedIn: (isLoggedIn) => set({ isLoggedIn }),
  logout: () => set({ user: null, role: 'traveler', isLoggedIn: false }),
}));
