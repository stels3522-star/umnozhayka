"use client";

import { useEffect } from "react";

/** Сессии короче 5 секунд не сохраняем — это случайные заходы. */
const MIN_SESSION_SECONDS = 5;

/**
 * Записывает время, проведённое ребёнком на странице.
 *
 * Длительность отправляется кусками: при скрытии вкладки и при уходе
 * со страницы. Время, пока вкладка была скрыта, не засчитывается.
 */
export function useSessionTracker(childId: string): void {
  useEffect(() => {
    let lastReportAt = Date.now();

    function sendSession(keepalive = false): void {
      const now = Date.now();
      const duration = Math.floor((now - lastReportAt) / 1000);

      if (duration < MIN_SESSION_SECONDS) return;
      lastReportAt = now;

      try {
        void fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ childId, duration }),
          keepalive,
        }).catch((error) => {
          console.warn("Session save failed:", error);
        });
      } catch (error) {
        console.warn("Session save failed:", error);
      }
    }

    function handleVisibilityChange(): void {
      if (document.visibilityState === "hidden") {
        sendSession(true);
      } else {
        // Пока вкладка была скрыта, ребёнок не занимался.
        lastReportAt = Date.now();
      }
    }

    function handlePageHide(): void {
      sendSession(true);
    }

    window.addEventListener("beforeunload", handlePageHide);
    window.addEventListener("pagehide", handlePageHide);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      sendSession(true);
      window.removeEventListener("beforeunload", handlePageHide);
      window.removeEventListener("pagehide", handlePageHide);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, [childId]);
}
