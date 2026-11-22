import type { Accent } from "@/types";

/**
 * Семантические классы для акцентных цветов профилей и островов.
 * Для мелкого текста используются затемнённые оттенки — ради контраста.
 */
export const accentStyles: Record<
  Accent,
  {
    soft: string;
    softBorder: string;
    text: string;
    solid: string;
    ring: string;
  }
> = {
  primary: {
    soft: "bg-primary-soft",
    softBorder: "border-primary/20",
    text: "text-primary-active",
    solid: "bg-primary",
    ring: "ring-primary/20",
  },
  secondary: {
    soft: "bg-secondary-soft",
    softBorder: "border-secondary/40",
    text: "text-ink",
    solid: "bg-secondary",
    ring: "ring-secondary/30",
  },
  success: {
    soft: "bg-success-soft",
    softBorder: "border-success/30",
    text: "text-success-text",
    solid: "bg-success",
    ring: "ring-success/25",
  },
  error: {
    soft: "bg-error-soft",
    softBorder: "border-error/30",
    text: "text-error-text",
    solid: "bg-error",
    ring: "ring-error/25",
  },
};

export const accentOrder: readonly Accent[] = [
  "primary",
  "secondary",
  "success",
  "error",
];
