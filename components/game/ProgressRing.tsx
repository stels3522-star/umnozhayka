"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { colors } from "@/styles/design-system";

type RingColor = "primary" | "secondary" | "success";

const RING_COLORS: Record<
  RingColor,
  { stroke: string; track: string }
> = {
  primary: {
    stroke: colors.primary,
    track: colors.primarySoft,
  },
  secondary: {
    stroke: colors.secondaryActive,
    track: colors.secondarySoft,
  },
  success: {
    stroke: colors.success,
    track: colors.successSoft,
  },
};

interface ProgressRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: RingColor;
  centerLabel?: ReactNode;
  centerSubLabel?: string;
  ariaLabel?: string;
  className?: string;
}

/**
 * Круговой прогресс на Framer Motion. Уважает reduced-motion:
 * при системной настройке кольцо появляется сразу без анимации.
 */
export function ProgressRing({
  value,
  size = 80,
  strokeWidth = 8,
  color = "primary",
  centerLabel,
  centerSubLabel,
  ariaLabel,
  className,
}: ProgressRingProps) {
  const reduceMotion = useReducedMotion();
  const clampedValue = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (clampedValue / 100) * circumference;
  const palette = RING_COLORS[color];

  return (
    <div
      role="img"
      aria-label={ariaLabel ?? `Прогресс ${Math.round(clampedValue)}%`}
      className={cn("relative inline-flex shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={palette.track}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={palette.stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={
            reduceMotion
              ? false
              : { strokeDashoffset: circumference }
          }
          animate={{ strokeDashoffset: dashOffset }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.8, ease: "easeOut" }
          }
        />
      </svg>

      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-lg font-extrabold leading-none text-ink">
          {centerLabel ?? `${Math.round(clampedValue)}%`}
        </span>
        {centerSubLabel ? (
          <span className="mt-0.5 text-caption font-semibold text-ink-muted">
            {centerSubLabel}
          </span>
        ) : null}
      </span>
    </div>
  );
}
