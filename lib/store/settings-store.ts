"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { SubscriptionPlan } from "@/types";

interface SettingsState {
  dailyGoalMinutes: number;
  soundEnabled: boolean;
  emailReports: boolean;
  plan: SubscriptionPlan;
  hydrated: boolean;
  setDailyGoal: (minutes: number) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setEmailReports: (enabled: boolean) => void;
  setPlan: (plan: SubscriptionPlan) => void;
  setHydrated: (value: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      dailyGoalMinutes: 15,
      soundEnabled: true,
      emailReports: true,
      plan: "free",
      hydrated: false,

      setDailyGoal: (dailyGoalMinutes) => set({ dailyGoalMinutes }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setEmailReports: (emailReports) => set({ emailReports }),
      setPlan: (plan) => set({ plan }),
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
