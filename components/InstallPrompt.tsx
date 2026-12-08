"use client";

import { useEffect, useState } from "react";

/** Нестандартное событие Chrome/Edge с сохранённым промптом установки. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

/** Баннер «Установить приложение», который появляется, когда PWA готова к установке. */
export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    function handleBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    }

    function handleInstalled() {
      setDeferredPrompt(null);
    }

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt,
    );
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) {
      return;
    }

    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } catch (error) {
      console.warn("Не удалось показать установку приложения:", error);
    } finally {
      // Промпт можно использовать только один раз.
      setDeferredPrompt(null);
    }
  }

  if (!deferredPrompt) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Установка приложения"
      className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-md items-center justify-between gap-4 rounded-card bg-purple-700 p-4 text-white shadow-lg"
    >
      <div>
        <div className="font-heading text-lg font-bold">
          Установить приложение
        </div>
        <div className="text-sm opacity-90">
          Быстрый доступ с главного экрана
        </div>
      </div>
      <button
        type="button"
        onClick={handleInstall}
        className="min-h-touch shrink-0 rounded-control bg-white px-4 font-sans font-extrabold text-primary transition-transform duration-base ease-out-soft active:scale-tap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 motion-reduce:active:scale-100"
      >
        Установить
      </button>
    </div>
  );
}
