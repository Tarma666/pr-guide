import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  role: 'traveler',
  isLoggedIn: false,

  setUser: (user) => set({ user }),
  setRole: (role) => set({ role }),
  setIsLoggedIn: (isLoggedIn) => set({ isLoggedIn }),
  logout: () => set({ user: null, role: 'traveler', isLoggedIn: false }),
}));
