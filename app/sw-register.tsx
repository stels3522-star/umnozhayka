"use client";

import { useEffect } from "react";

/** Регистрирует service worker после полной загрузки страницы. */
export default function SWRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    function register() {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .catch((error: unknown) => {
          console.warn("Не удалось зарегистрировать service worker:", error);
        });
    }

    // Если страница уже загрузилась к моменту гидратации — регистрируем сразу.
    if (document.readyState === "complete") {
      register();
      return;
    }

    window.addEventListener("load", register, { once: true });

    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
