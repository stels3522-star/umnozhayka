"use client";

import { useEffect } from "react";

import { setSoundEnabled as setAudioEnabled } from "@/lib/sounds";
import { useProgressStore } from "@/lib/store/progress-store";
import { useSettingsStore } from "@/lib/store/settings-store";

let didHydrate = false;

/**
 * Один раз перечитывает Zustand-сторы из localStorage после монтирования.
 * Благодаря skipHydration серверный HTML и первый клиентский рендер совпадают.
 */
export function StoreHydrator() {
  useEffect(() => {
    // Держим звуковой движок в курсе настройки из localStorage.
    const unsubscribe = useSettingsStore.subscribe((state, previous) => {
      if (state.soundEnabled !== previous.soundEnabled) {
        setAudioEnabled(state.soundEnabled);
      }
    });

    if (didHydrate) return unsubscribe;
    didHydrate = true;

    void Promise.allSettled([
      useProgressStore.persist.rehydrate(),
      useSettingsStore.persist.rehydrate(),
    ]).then(() => {
      if (!useProgressStore.getState().hydrated) {
        useProgressStore.getState().setHydrated(true);
      }
      if (!useSettingsStore.getState().hydrated) {
        useSettingsStore.getState().setHydrated(true);
      }

      setAudioEnabled(useSettingsStore.getState().soundEnabled);
    });

    return unsubscribe;
  }, []);

  return null;
}
