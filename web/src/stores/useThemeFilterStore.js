import { create } from 'zustand'

export const useThemeFilterStore = create((set) => ({
  draftThemes: [],
  appliedThemes: [],
  appliedRegion: null,
  appliedDays: null,
  appliedMode: { online: false, offline: false },
  appliedLanguage: null,

  toggleDraftTheme: (theme) => set((state) => ({
    draftThemes: state.draftThemes.includes(theme)
      ? state.draftThemes.filter((t) => t !== theme)
      : [...state.draftThemes, theme]
  })),

  applyFilters: (region, days, mode, language) => set((state) => ({
    appliedThemes: state.draftThemes,
    appliedRegion: region,
    appliedDays: days,
    appliedMode: mode,
    appliedLanguage: language
  })),

  applyThemeImmediately: (theme) => set({ 
    draftThemes: [theme], 
    appliedThemes: [theme] 
  }),

  clearThemes: () => set({ 
    draftThemes: [], 
    appliedThemes: [],
    appliedRegion: null,
    appliedDays: null,
    appliedMode: { online: false, offline: false },
    appliedLanguage: null
  }),
}))
