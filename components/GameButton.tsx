"use client";

import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

import {
  gameButtonVariants,
  type GameButtonSize,
  type GameButtonVariant,
} from "./game-button-styles";

export type {
  GameButtonSize,
  GameButtonVariant,
} from "./game-button-styles";

export interface GameButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: GameButtonVariant;
  size?: GameButtonSize;
  /** Показывает спиннер и блокирует повторные нажатия. */
  loading?: boolean;
  /** Растянуть кнопку на всю ширину контейнера. */
  fullWidth?: boolean;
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
 * Крупная игровая кнопка в стиле Roblox: объёмная тень, подпрыгивание
 * при наведении и «продавливание» при нажатии.
 *
 * ```tsx
 * <GameButton variant="primary" size="lg" onClick={start}>
 *   Начать приключение
 * </GameButton>
 * ```
 */
export const GameButton = forwardRef<HTMLButtonElement, GameButtonProps>(
  function GameButton(
    {
      children,
      className,
      variant = "primary",
      size = "md",
      loading = false,
      fullWidth = false,
      disabled,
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
        className={gameButtonVariants({
          variant,
          size,
          fullWidth,
          className: cn(
            !loading && "disabled:opacity-50 disabled:shadow-none",
            className,
          ),
        })}
        {...props}
      >
        {loading ? <Spinner /> : null}
        {children}
      </button>
    );
  },
);

GameButton.displayName = "GameButton";

export default GameButton;
