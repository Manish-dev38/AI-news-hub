import { create } from "zustand";

interface PreferencesState {
  categories: string[];
  sources: string[];
  notificationsEnabled: boolean;
  briefingTime: string;
  briefingTimezone: string;
  toggleCategory: (slug: string) => void;
  setNotifications: (enabled: boolean) => void;
  setBriefingTime: (time: string) => void;
}

export const usePreferences = create<PreferencesState>((set) => ({
  categories: [],
  sources: [],
  notificationsEnabled: false,
  briefingTime: "08:00",
  briefingTimezone: "Asia/Kolkata",
  toggleCategory: (slug) =>
    set((state) => ({
      categories: state.categories.includes(slug)
        ? state.categories.filter((item) => item !== slug)
        : [...state.categories, slug],
    })),
  setNotifications: (notificationsEnabled) => set({ notificationsEnabled }),
  setBriefingTime: (briefingTime) => set({ briefingTime }),
}));
