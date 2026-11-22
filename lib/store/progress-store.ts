"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { CHILDREN } from "@/lib/children";
import {
  calculateStars,
  createEmptyChildProgress,
  createEmptyMultiplierProgress,
} from "@/lib/utils";
import type {
  BattleResult,
  ChildProgress,
  MultiplierProgress,
} from "@/types";

interface ProgressState {
  children: Record<string, ChildProgress>;
  activeChildId: string | null;
  hydrated: boolean;
  setActiveChild: (childId: string) => void;
  recordAnswer: (
    childId: string,
    multiplier: number,
    isCorrect: boolean,
  ) => void;
  finishBattle: (result: BattleResult) => void;
  resetChildProgress: (childId: string) => void;
  setHydrated: (value: boolean) => void;
}

function createInitialChildren(): Record<string, ChildProgress> {
  return Object.fromEntries(
    CHILDREN.map((child) => [
      child.id,
      createEmptyChildProgress(child.id),
    ]),
  );
}

function recalculateTotalStars(
  multipliers: Record<number, MultiplierProgress>,
): number {
  return Object.values(multipliers).reduce(
    (sum, multiplier) => sum + multiplier.stars,
    0,
  );
}

/**
 * Прогресс хранится в localStorage через Zustand persist.
 * Позже сюда можно добавить синхронизацию с Supabase.
 */
export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      children: createInitialChildren(),
      activeChildId: null,
      hydrated: false,

      setActiveChild: (childId) => set({ activeChildId: childId }),

      recordAnswer: (childId, multiplier, isCorrect) =>
        set((state) => {
          const current =
            state.children[childId] ??
            createEmptyChildProgress(childId);
          const previous =
            current.multipliers[multiplier] ??
            createEmptyMultiplierProgress(multiplier);

          const next = {
            ...previous,
            correct: previous.correct + (isCorrect ? 1 : 0),
            total: previous.total + 1,
            lastPracticedAt: new Date().toISOString(),
          };
          const stars = calculateStars(next.correct, next.total);
          const updated: MultiplierProgress = {
            ...next,
            stars,
            mastered:
              previous.mastered ||
              (next.total >= 8 && stars === 3),
          };
          const multipliers = {
            ...current.multipliers,
            [multiplier]: updated,
          };

          return {
            children: {
              ...state.children,
              [childId]: {
                ...current,
                multipliers,
                totalStars: recalculateTotalStars(multipliers),
                lastActiveAt: new Date().toISOString(),
              },
            },
          };
        }),

      finishBattle: (result) =>
        set((state) => {
          const current =
            state.children[result.childId] ??
            createEmptyChildProgress(result.childId);
          const previous =
            current.multipliers[result.multiplier] ??
            createEmptyMultiplierProgress(result.multiplier);
          const stars = Math.max(previous.stars, result.stars);
          const updated: MultiplierProgress = {
            ...previous,
            correct: previous.correct + result.score,
            total: previous.total + result.total,
            stars,
            mastered:
              previous.mastered ||
              (result.victory && stars >= 2),
            bestBattleScore: Math.max(
              previous.bestBattleScore ?? 0,
              result.score,
            ),
            lastPracticedAt: new Date().toISOString(),
          };
          const multipliers = {
            ...current.multipliers,
            [result.multiplier]: updated,
          };

          return {
            children: {
              ...state.children,
              [result.childId]: {
                ...current,
                multipliers,
                totalStars: recalculateTotalStars(multipliers),
                lastActiveAt: new Date().toISOString(),
              },
            },
          };
        }),

      resetChildProgress: (childId) =>
        set((state) => ({
          children: {
            ...state.children,
            [childId]: createEmptyChildProgress(childId),
          },
        })),

      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: "umnozhayka-progress-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
