"use client";

import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

import { buttonVariants, type ButtonSize, type ButtonVariant } from "./button-styles";

export type { ButtonSize, ButtonVariant } from "./button-styles";

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Визуальный стиль кнопки. */
  variant?: ButtonVariant;
  /** Размер. Любой размер сохраняет кликабельную зону ≥ 48×48px. */
  size?: ButtonSize;
  /** Показывает спиннер и блокирует повторные нажатия. */
  loading?: boolean;
  /** Растянуть кнопку на всю ширину контейнера. */
  fullWidth?: boolean;
  /** Иконка слева от текста (декоративная). */
  leftIcon?: ReactNode;
  /** Иконка справа от текста (декоративная). */
  rightIcon?: ReactNode;
}

function Spinner() {
  return (
    <svg
      className="h-5 w-5 shrink-0 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
      />
    </svg>
  );
}

/**
 * Крупная «детская» кнопка с мягкой тенью, скруглением 16px,
 * увеличением до 1.05 при наведении и уменьшением до 0.95 при нажатии.
 *
 * ```tsx
 * <Button variant="success" size="lg" onClick={checkAnswer}>
 *   Проверить
 * </Button>
 * ```
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref,
  ) {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={buttonVariants({
          variant,
          size,
          fullWidth,
          className: cn(
            !loading && "disabled:opacity-60 disabled:shadow-none",
            className,
          ),
        })}
        {...props}
      >
        {loading ? (
          <Spinner />
        ) : leftIcon ? (
          <span className="shrink-0" aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}

        <span className="truncate">{children}</span>

        {!loading && rightIcon ? (
          <span className="shrink-0" aria-hidden="true">
            {rightIcon}
          </span>
        ) : null}
      </button>
    );
  },
);

Button.displayName = "Button";
