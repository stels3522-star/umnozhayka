"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface SettingsState {
  dailyGoalMinutes: number;
  soundEnabled: boolean;
  hydrated: boolean;
  setDailyGoal: (minutes: number) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setHydrated: (value: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      dailyGoalMinutes: 15,
      soundEnabled: true,
      hydrated: false,

      setDailyGoal: (dailyGoalMinutes) => set({ dailyGoalMinutes }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: "umnozhayka-settings-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      version: 1,
      // Версия 1: поле emailReports удалено из приложения. Миграция
      // вычищает его из localStorage, сохраняя остальные настройки.
      migrate: (persistedState) => {
        const state = (persistedState ?? {}) as SettingsState & {
          emailReports?: boolean;
        };
        const { emailReports: _removed, ...rest } = state;
        return rest;
      },
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
