"use client";

import { useEffect, useState } from "react";

const DISMISSED_KEY = "pwa-install-dismissed";

/** Нестандартное событие Chrome/Edge с сохранённым промптом установки. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone ===
      true
  );
}

function rememberDismissed(): void {
  try {
    localStorage.setItem(DISMISSED_KEY, "true");
  } catch {
    // Приватный режим или отключённое хранилище — просто не запоминаем.
  }
}

/**
 * Компактная кнопка «Установить приложение».
 *
 * Показывается только если браузер предложил установку, приложение не
 * запущено как standalone, пользователь не закрывал кнопку ранее и у него
 * нет активной подписки. Подписчикам реклама установки не нужна.
 */
export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [hasActiveSubscription, setHasActiveSubscription] = useState<
    boolean | null
  >(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [footerVisible, setFooterVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const standalone = isStandaloneMode();
    setIsStandalone(standalone);

    let storedDismissed = false;

    try {
      storedDismissed = localStorage.getItem(DISMISSED_KEY) === "true";

      // Установленное приложение больше никогда не предлагаем.
      if (standalone) {
        localStorage.setItem(DISMISSED_KEY, "true");
        storedDismissed = true;
      }
    } catch {
      storedDismissed = standalone;
    }

    setDismissed(storedDismissed);
    setReady(true);

    let cancelled = false;

    // Статус подписки живёт на сервере; до ответа кнопку не показываем.
    fetch("/api/subscription/status", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          return null;
        }

        const data: unknown = await response.json();

        if (
          data &&
          typeof data === "object" &&
          "active" in data &&
          typeof data.active === "boolean"
        ) {
          return data.active;
        }

        return null;
      })
      .then((active) => {
        if (!cancelled && active !== null) {
          setHasActiveSubscription(active);
        }
      })
      .catch(() => {
        // Не знаем статус — лучше не показывать баннер подписчику.
      });

    function handleBeforeInstallPrompt(event: Event) {
      event.preventDefault();

      if (isStandaloneMode()) {
        return;
      }

      setDeferredPrompt(event as BeforeInstallPromptEvent);
    }

    function handleInstalled() {
      setDeferredPrompt(null);
      setDismissed(true);
      rememberDismissed();
    }

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt,
    );
    window.addEventListener("appinstalled", handleInstalled);

    // Не перекрываем футер: пока он в зоне видимости, кнопку прячем.
    // Считаем пересечение по координатам — это работает, даже если
    // футер появился после монтирования layout (SSR-стриминг).
    function updateFooterVisibility() {
      const footer = document.querySelector("footer");

      if (!footer) {
        return;
      }

      const rect = footer.getBoundingClientRect();
      setFooterVisible(rect.top < window.innerHeight && rect.bottom > 0);
    }

    updateFooterVisibility();
    const footerCheck = window.setTimeout(updateFooterVisibility, 1000);

    window.addEventListener("scroll", updateFooterVisibility, {
      passive: true,
    });
    window.addEventListener("resize", updateFooterVisibility);

    return () => {
      cancelled = true;
      window.clearTimeout(footerCheck);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleInstalled);
      window.removeEventListener("scroll", updateFooterVisibility);
      window.removeEventListener("resize", updateFooterVisibility);
    };
  }, []);

  function dismiss() {
    setDismissed(true);
    setDeferredPrompt(null);
    rememberDismissed();
  }

  async function handleInstall() {
    if (!deferredPrompt) {
      return;
    }

    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;

      if (choice.outcome === "accepted") {
        dismiss();
      }
    } catch (error) {
      console.warn("Не удалось показать установку приложения:", error);
    } finally {
      // Промпт можно использовать только один раз.
      setDeferredPrompt(null);
    }
  }

  const shouldShow =
    ready &&
    deferredPrompt !== null &&
    !isStandalone &&
    !dismissed &&
    hasActiveSubscription === false &&
    !footerVisible;

  if (!shouldShow) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Установка приложения"
      style={{
        position: "fixed",
        bottom: "80px",
        right: "16px",
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "10px 16px",
        backgroundColor: "#7c3aed",
        color: "white",
        borderRadius: "24px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        fontSize: "14px",
        maxWidth: "280px",
      }}
    >
      <button
        type="button"
        onClick={handleInstall}
        style={{
          padding: 0,
          border: "none",
          background: "none",
          color: "inherit",
          font: "inherit",
          fontWeight: 700,
          whiteSpace: "nowrap",
          cursor: "pointer",
        }}
      >
        📲 Установить
      </button>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Скрыть предложение установки"
        title="Больше не предлагать"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "24px",
          height: "24px",
          padding: 0,
          border: "none",
          borderRadius: "50%",
          background: "rgba(255, 255, 255, 0.2)",
          color: "white",
          fontSize: "12px",
          lineHeight: 1,
          cursor: "pointer",
          flexShrink: 0,
        }}
      >
        ✕
      </button>
    </div>
  );
}
