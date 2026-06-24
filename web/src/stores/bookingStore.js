import { create } from 'zustand';

export const useBookingStore = create((set) => ({
  bookingList: [],
  activeBooking: null,

  setBookingList: (bookingList) => set({ bookingList }),
  setActiveBooking: (activeBooking) => set({ activeBooking }),
}));
