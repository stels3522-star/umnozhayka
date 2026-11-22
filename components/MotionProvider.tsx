"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Глобально уважает системную настройку «уменьшить движение»:
 * Framer Motion оставляет только безопасные fade-анимации.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">{children}</MotionConfig>
  );
}
