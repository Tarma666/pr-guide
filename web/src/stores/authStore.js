import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: { id: 1, name: 'Test Guide' },
  role: 'guide',
  isLoggedIn: true,

  setUser: (user) => set({ user }),
  setRole: (role) => set({ role }),
  setIsLoggedIn: (isLoggedIn) => set({ isLoggedIn }),
  logout: () => set({ user: null, role: 'traveler', isLoggedIn: false }),
}));
