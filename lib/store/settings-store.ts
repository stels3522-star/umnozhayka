"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface SettingsState {
  dailyGoalMinutes: number;
  soundEnabled: boolean;
  emailReports: boolean;
  hydrated: boolean;
  setDailyGoal: (minutes: number) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setEmailReports: (enabled: boolean) => void;
  setHydrated: (value: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      dailyGoalMinutes: 15,
      soundEnabled: true,
      emailReports: true,
      hydrated: false,

      setDailyGoal: (dailyGoalMinutes) => set({ dailyGoalMinutes }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setEmailReports: (emailReports) => set({ emailReports }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: "umnozhayka-settings-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
