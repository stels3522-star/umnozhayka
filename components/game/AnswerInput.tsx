"use client";

import { useId, type FormEvent } from "react";

import { GameButton } from "@/components/GameButton";
import { cn } from "@/lib/utils";
import type { AnswerStatus } from "@/types";

interface AnswerInputProps {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
  /** Необязательный звук клика по кнопке отправки. */
  onButtonClick?: () => void;
  disabled?: boolean;
  status?: AnswerStatus;
  buttonLabel?: string;
  idleHint?: string;
  correctHint?: string;
  wrongHint?: string;
}

/**
 * Крупное поле ответа с цифровой клавиатурой на мобильных
 * и мягкой обратной связью без кричащего красного.
 */
export function AnswerInput({
  value,
  onValueChange,
  onSubmit,
  onButtonClick,
  disabled = false,
  status = "idle",
  buttonLabel = "Проверить",
  idleHint = "Введи ответ и нажми «Проверить».",
  correctHint = "Верно! Идём дальше…",
  wrongHint = "Почти! Попробуй ещё раз — у тебя получится.",
}: AnswerInputProps) {
  const inputId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label
        htmlFor={inputId}
        className="block text-small font-extrabold text-ink"
      >
        Твой ответ
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={inputId}
          value={value}
          onChange={(event) =>
            onValueChange(
              event.target.value.replace(/\D/g, "").slice(0, 3),
            )
          }
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={3}
          autoComplete="off"
          enterKeyHint="done"
          disabled={disabled}
          aria-invalid={status === "wrong"}
          aria-describedby={`${inputId}-hint`}
          placeholder="?"
          className={cn(
            "min-h-14 w-full flex-1 rounded-control border-2 bg-surface px-4",
            "text-center font-heading text-3xl font-extrabold tracking-[0.12em] text-ink",
            "shadow-soft outline-none transition-[border-color,box-shadow] duration-base ease-out-soft",
            "placeholder:text-ink-muted/40",
            "focus:ring-4",
            status === "idle" &&
              "border-border focus:border-primary focus:ring-primary/20",
            status === "correct" &&
              "border-success focus:border-success focus:ring-success/20",
            status === "wrong" &&
              "border-error focus:border-error focus:ring-error/20",
            "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
          )}
        />

        <GameButton
          type="submit"
          size="lg"
          disabled={disabled || value.length === 0}
          onClick={onButtonClick}
          className="sm:w-auto"
        >
          {buttonLabel}
        </GameButton>
      </div>

      <p
        id={`${inputId}-hint`}
        aria-live="polite"
        className={cn(
          "min-h-5 text-sm font-semibold",
          status === "idle" && "text-ink-muted",
          status === "correct" && "text-success-text",
          status === "wrong" && "text-error-text",
        )}
      >
        {status === "correct"
          ? correctHint
          : status === "wrong"
            ? wrongHint
            : idleHint}
      </p>
    </form>
  );
}
