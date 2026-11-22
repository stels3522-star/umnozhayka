"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import type { AnswerStatus, Example } from "@/types";

interface ExampleCardProps {
  example: Example;
  index: number;
  total: number;
  status: AnswerStatus;
  /** В битве ответ показывается сразу после ошибки. */
  revealAnswerOnWrong?: boolean;
  className?: string;
}

/**
 * Карточка примера. Цифры всегда не меньше 48px на мобильных,
 * ответ появляется только после правильного ответа.
 */
export function ExampleCard({
  example,
  index,
  total,
  status,
  revealAnswerOnWrong = false,
  className,
}: ExampleCardProps) {
  const answerRevealed =
    status === "correct" ||
    (status === "wrong" && revealAnswerOnWrong);
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -14, scale: 0.98 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn(
        "relative overflow-hidden rounded-card border border-border/70 bg-surface p-6 shadow-card sm:p-8",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-secondary/20 blur-2xl"
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex min-h-8 items-center rounded-pill bg-primary-soft px-3 text-sm font-extrabold text-primary-active">
            Пример {index + 1} из {total}
          </span>
          <span className="inline-flex items-center gap-1 rounded-pill bg-secondary-soft px-3 py-1 text-sm font-extrabold text-ink">
            ×{example.multiplier}
          </span>
        </div>

        <div aria-live="polite" aria-atomic="true">
          <p className="mt-7 text-center text-sm font-extrabold uppercase tracking-[0.18em] text-ink-muted">
            Сколько будет?
          </p>
          <p className="math-expression mt-3 text-center">
            {example.multiplier}{" "}
            <span className="text-primary">×</span>{" "}
            {example.multiplicand}{" "}
            <span className="text-ink-muted">=</span>{" "}
            <span
              className={cn(
                "text-primary",
                status === "correct" && "text-success-text",
                status === "wrong" && "text-error-text",
              )}
            >
              {answerRevealed ? example.answer : "?"}
            </span>
          </p>
        </div>

        <p className="mt-5 text-center text-sm text-ink-muted">
          {status === "correct"
            ? "Отличный ответ! Идём к следующему."
            : status === "wrong"
              ? revealAnswerOnWrong
                ? "Правильный ответ — на карточке. Следующий пример уже близко."
                : "Не спеши — попробуй ещё раз."
              : "Введи ответ и проверь себя."}
        </p>
      </div>
    </motion.div>
  );
}
