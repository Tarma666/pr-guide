import { create } from 'zustand';

export const useWishlistStore = create((set, get) => ({
  // 기존 브로셔(id: 1, 3 등)가 있다고 가정하고 더미 초기화
  wishlistedBrochureIds: [1, 3, 2],

  toggleWishlist: (brochureId) =>
    set((state) => {
      const isWishlisted = state.wishlistedBrochureIds.includes(brochureId);
      if (isWishlisted) {
        return {
          wishlistedBrochureIds: state.wishlistedBrochureIds.filter((id) => id !== brochureId),
        };
      } else {
        return {
          wishlistedBrochureIds: [...state.wishlistedBrochureIds, brochureId],
        };
      }
    }),
    
  isWishlisted: (brochureId) => {
    return get().wishlistedBrochureIds.includes(brochureId);
  }
}));
