"use client";

import { useEffect } from "react";

import { useProgressStore } from "@/lib/store/progress-store";
import { useSettingsStore } from "@/lib/store/settings-store";

let didHydrate = false;

/**
 * Один раз перечитывает Zustand-сторы из localStorage после монтирования.
 * Благодаря skipHydration серверный HTML и первый клиентский рендер совпадают.
 */
export function StoreHydrator() {
  useEffect(() => {
    if (didHydrate) return;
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
    });
  }, []);

  return null;
}
