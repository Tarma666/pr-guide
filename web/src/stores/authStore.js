import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: { 
    id: 5, 
    name: '김타르마',
    licenses: [] 
  },
  role: 'guide',
  isLoggedIn: true,
  isPhoneVerified: false,

  setUser: (user) => set({ user }),
  setRole: (role) => set({ role }),
  setIsLoggedIn: (isLoggedIn) => set({ isLoggedIn }),
  setPhoneVerified: (isPhoneVerified) => set({ isPhoneVerified }),
  logout: () => set({ user: null, role: 'traveler', isLoggedIn: false, isPhoneVerified: false }),
}));
