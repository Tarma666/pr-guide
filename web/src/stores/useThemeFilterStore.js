import { create } from 'zustand'

export const useThemeFilterStore = create((set) => ({
  draftThemes: [],
  appliedThemes: [],
  toggleDraftTheme: (theme) => set((state) => ({
    draftThemes: state.draftThemes.includes(theme)
      ? state.draftThemes.filter((t) => t !== theme)
      : [...state.draftThemes, theme]
  })),
  applyThemes: () => set((state) => ({ appliedThemes: state.draftThemes })),
  applyThemeImmediately: (theme) => set({ draftThemes: [theme], appliedThemes: [theme] }),
  clearThemes: () => set({ draftThemes: [], appliedThemes: [] }),
}))
