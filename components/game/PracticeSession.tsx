"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AlyonaCharacter } from "@/components/characters/AlyonaCharacter";
import { BossCharacter } from "@/components/characters/BossCharacter";
import { AnswerInput } from "@/components/game/AnswerInput";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { getIslandTitle } from "@/lib/islands";
import { isUuid } from "@/lib/utils";
import type { AnswerStatus } from "@/types";

const TOTAL_EXAMPLES = 10;
const CORRECT_DELAY = 900;
const WRONG_DELAY = 1400;

interface PracticeSessionProps {
  childId: string;
  multiplier: number;
}

interface PracticeExample {
  id: string;
  multiplier: number;
  multiplicand: number;
  result: number;
  previousMistakes: number;
}

interface PracticeResponse {
  readyForBoss: boolean;
  examples: PracticeExample[];
  totalMastered: number;
  totalNeeded: number;
}

function isPracticeExample(value: unknown): value is PracticeExample {
  if (!value || typeof value !== "object") return false;

  const example = value as Record<string, unknown>;

  return (
    typeof example.id === "string" &&
    typeof example.multiplier === "number" &&
    typeof example.multiplicand === "number" &&
    typeof example.result === "number" &&
    typeof example.previousMistakes === "number"
  );
}

function isPracticeResponse(value: unknown): value is PracticeResponse {
  if (!value || typeof value !== "object") return false;

  const response = value as Record<string, unknown>;

  return (
    typeof response.readyForBoss === "boolean" &&
    Array.isArray(response.examples) &&
    response.examples.every(isPracticeExample) &&
    typeof response.totalMastered === "number" &&
    typeof response.totalNeeded === "number"
  );
}

function getHint(example: PracticeExample): string {
  const { multiplier, multiplicand, result } = example;

  if (multiplier === 9) {
    const digitSum = String(result)
      .split("")
      .reduce((sum, digit) => sum + Number(digit), 0);

    return `Умножение на 9 — хитрое число! Сумма цифр результата всегда равна 9. Проверь: ${String(result).split("").join(" + ")} = ${digitSum}.`;
  }

  if (multiplier === 5) {
    return `Умножение на 5 — всегда заканчивается на 0 или 5. Если ${multiplicand} чётное — ответ оканчивается на 0, если нечётное — на 5.`;
  }

  if (multiplier === 2) {
    return `Умножение на 2 — это просто удвоение: ${multiplicand} + ${multiplicand} = ${result}.`;
  }

  if (multiplicand === multiplier) {
    return `Это квадрат числа: ${multiplier} × ${multiplier} = ${result}. Запомни как особенный пример!`;
  }

  return `Попробуй представить: ${multiplier} групп по ${multiplicand}. Или ${multiplicand} групп по ${multiplier}. Результат одинаковый!`;
}

/** Тренировка острова: случайные примеры, мягкая обратная связь и подсказки. */
export function PracticeSession({
  childId,
  multiplier,
}: PracticeSessionProps) {
  const canPersist = isUuid(childId);

  const [examples, setExamples] = useState<PracticeExample[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<AnswerStatus>("idle");
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [readyForBoss, setReadyForBoss] = useState(false);
  const [totalMastered, setTotalMastered] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPractice() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/practice/${childId}/${multiplier}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(
            `Не удалось загрузить тренировку (${response.status}).`,
          );
        }

        const data: unknown = await response.json();

        if (!isPracticeResponse(data)) {
          throw new Error("Сервер вернул неожиданный ответ.");
        }

        setTotalMastered(data.totalMastered);

        if (data.readyForBoss) {
          setReadyForBoss(true);
          setExamples([]);
          return;
        }

        if (data.examples.length === 0) {
          throw new Error("Нет примеров для тренировки.");
        }

        setReadyForBoss(false);
        setExamples(data.examples);
        setCurrentIndex(0);
        setAnswer("");
        setFeedback("idle");
        setShowHint(false);
        setWrongAttempts(0);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Error loading practice:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Не удалось загрузить тренировку.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadPractice();

    return () => controller.abort();
  }, [childId, multiplier, reloadToken]);

  const currentExample = examples[currentIndex];
  const answered =
    currentIndex + (feedback === "correct" ? 1 : 0);
  const progressPercent =
    examples.length > 0
      ? Math.round((answered / examples.length) * 100)
      : 0;
  const islandTitle = getIslandTitle(multiplier);

  useEffect(() => {
    if (feedback === "correct") {
      let cancelled = false;

      const timer = window.setTimeout(() => {
        if (currentIndex + 1 < examples.length) {
          setCurrentIndex((value) => value + 1);
          setAnswer("");
          setFeedback("idle");
          setShowHint(false);
          setWrongAttempts(0);
          setError(null);
          return;
        }

        if (!canPersist) {
          setReadyForBoss(true);
          setFeedback("idle");
          return;
        }

        async function finishRound() {
          setLoading(true);
          setError(null);

          try {
            const response = await fetch(
              `/api/practice/${childId}/${multiplier}`,
              { cache: "no-store" },
            );

            if (!response.ok) {
              throw new Error(
                `Не удалось проверить прогресс (${response.status}).`,
              );
            }

            const data: unknown = await response.json();

            if (!isPracticeResponse(data)) {
              throw new Error("Сервер вернул неожиданный ответ.");
            }

            if (cancelled) return;

            setTotalMastered(data.totalMastered);

            if (data.readyForBoss) {
              setReadyForBoss(true);
              setExamples([]);
              return;
            }

            if (data.examples.length === 0) {
              throw new Error("Нет примеров для тренировки.");
            }

            setExamples(data.examples);
            setCurrentIndex(0);
            setAnswer("");
            setFeedback("idle");
            setShowHint(false);
            setWrongAttempts(0);
          } catch (err) {
            if (cancelled) return;

            console.error("Error reloading practice:", err);
            setError(
              err instanceof Error
                ? err.message
                : "Не удалось проверить прогресс.",
            );
            setFeedback("idle");
          } finally {
            if (!cancelled) {
              setLoading(false);
            }
          }
        }

        void finishRound();
      }, CORRECT_DELAY);

      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }

    if (feedback === "wrong") {
      const timer = window.setTimeout(() => {
        setFeedback("idle");
        setAnswer("");
      }, WRONG_DELAY);

      return () => window.clearTimeout(timer);
    }
  }, [
    feedback,
    currentIndex,
    examples.length,
    canPersist,
    childId,
    multiplier,
  ]);

  async function handleSubmit() {
    if (!currentExample || submitting || feedback !== "idle") {
      return;
    }

    const numericAnswer = Number(answer);

    if (!Number.isFinite(numericAnswer)) {
      return;
    }

    const isCorrect = numericAnswer === currentExample.result;

    setSubmitting(true);
    setError(null);

    try {
      let timesWrong =
        currentExample.previousMistakes + wrongAttempts + 1;

      if (canPersist) {
        const response = await fetch("/api/practice/record", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            childId,
            multiplier,
            exampleResult: currentExample.result,
            isCorrect,
          }),
        });

        if (!response.ok) {
          throw new Error(
            `Не удалось сохранить результат (${response.status}).`,
          );
        }

        const data: unknown = await response
          .json()
          .catch(() => null);

        if (
          !isCorrect &&
          data &&
          typeof data === "object" &&
          "timesWrong" in data &&
          typeof data.timesWrong === "number"
        ) {
          timesWrong = data.timesWrong;
        }
      }

      if (isCorrect) {
        setFeedback("correct");
        setWrongAttempts(0);
        setShowHint(false);
        setTotalMastered((value) =>
          Math.min(TOTAL_EXAMPLES, value + 1),
        );
      } else {
        setWrongAttempts((value) => value + 1);
        setFeedback("wrong");

        if (timesWrong >= 2) {
          setShowHint(true);
        }
      }
    } catch (err) {
      console.error("Error saving practice answer:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось сохранить результат.",
      );
      setFeedback("idle");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="page-shell py-8 sm:py-12">
        <div className="mx-auto max-w-2xl">
          <Card padding="lg" className="text-center">
            <p
              aria-busy="true"
              className="text-lg font-bold text-ink-muted"
            >
              Загрузка тренировки…
            </p>
            <div className="mx-auto mt-4 h-3 w-40 animate-pulse rounded-pill bg-primary-soft" />
          </Card>
        </div>
      </main>
    );
  }

  if (readyForBoss) {
    return (
      <main className="page-shell py-8 sm:py-12">
        <div className="mx-auto max-w-2xl">
          <Link
            href={`/child/${childId}`}
            className="inline-flex min-h-touch items-center gap-2 rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
          >
            <span aria-hidden="true">←</span>
            К карте островов
          </Link>

          <Card
            padding="lg"
            className="mt-6 border-success/30 bg-success-soft/30 text-center"
          >
            <BossCharacter mood="idle" className="w-40 sm:w-48" />

            <p className="mt-4 text-sm font-extrabold uppercase tracking-[0.18em] text-success-text">
              Тренировка завершена
            </p>
            <h1 className="mt-2 text-h1">
              Отлично! Ты готов к битве!
            </h1>
            <p className="mt-3 text-lg text-ink-muted">
              Все примеры на ×{multiplier} освоены. Впереди — битва с
              драконом Нехочухой!
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href={`/child/${childId}/island/${multiplier}/boss`}
                className={buttonVariants({
                  variant: "success",
                  size: "lg",
                })}
              >
                Вызвать босса 🐉
              </Link>
              <Link
                href={`/child/${childId}`}
                className={buttonVariants({ variant: "secondary" })}
              >
                На карту
              </Link>
            </div>
          </Card>
        </div>
      </main>
    );
  }

  if (error && examples.length === 0) {
    return (
      <main className="page-shell py-8 sm:py-12">
        <div className="mx-auto max-w-2xl">
          <Card padding="lg" className="text-center">
            <h1 className="text-h2">Не удалось начать тренировку</h1>
            <p
              role="alert"
              className="mt-3 text-lg text-error-text"
            >
              {error}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button
                onClick={() => setReloadToken((value) => value + 1)}
              >
                Попробовать снова
              </Button>
              <Link
                href={`/child/${childId}`}
                className={buttonVariants({ variant: "secondary" })}
              >
                К карте
              </Link>
            </div>
          </Card>
        </div>
      </main>
    );
  }

  if (!currentExample) {
    return (
      <main className="page-shell py-8 sm:py-12">
        <div className="mx-auto max-w-2xl">
          <Card padding="lg" className="text-center">
            <p className="text-lg font-bold text-ink-muted">
              Нет примеров для тренировки.
            </p>
            <Link
              href={`/child/${childId}`}
              className={buttonVariants({ className: "mt-6" })}
            >
              К карте островов
            </Link>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/child/${childId}`}
            className="inline-flex min-h-touch items-center gap-2 rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
          >
            <span aria-hidden="true">←</span>
            К карте островов
          </Link>
          <span className="inline-flex items-center rounded-pill bg-primary-soft px-4 py-2 text-sm font-extrabold text-primary-active">
            Тренировка · ×{multiplier}
          </span>
        </div>

        <div className="mt-6">
          <p className="text-sm font-bold text-ink-muted">
            Остров {islandTitle}
          </p>
          <h1 className="mt-1 text-h1">Тренировка</h1>
          <p className="mt-2 text-lg text-ink-muted">
            Реши примеры в удобном темпе. Таймера нет — можно
            подумать столько, сколько нужно.
          </p>
        </div>

        <Card
          padding="lg"
          className="mt-6 border-primary/20 bg-surface"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-ink-muted">
            <span>
              Пример {currentIndex + 1} из {examples.length}
            </span>
            <span>
              Освоено: {totalMastered} из {TOTAL_EXAMPLES}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Прогресс тренировки"
            aria-valuemin={0}
            aria-valuemax={examples.length}
            aria-valuenow={answered}
            aria-valuetext={`${answered} из ${examples.length}`}
            className="mt-3 h-3 overflow-hidden rounded-pill bg-primary-soft"
          >
            <div
              className="h-full rounded-pill bg-primary transition-[width] duration-500 ease-out-soft"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
              Сколько получится?
            </p>
            <p
              className="mt-3 font-heading text-math font-extrabold text-ink"
              aria-label={`${multiplier} умножить на ${currentExample.multiplicand}`}
            >
              {multiplier} × {currentExample.multiplicand} = ?
            </p>
          </div>

          <div className="mt-8">
            <AnswerInput
              value={answer}
              onValueChange={setAnswer}
              onSubmit={handleSubmit}
              disabled={submitting || feedback !== "idle"}
              status={feedback}
              buttonLabel="Ответить"
              idleHint="Введи ответ и нажми «Ответить»."
              correctHint="✅ Правильно! Молодец!"
              wrongHint="❌ Не совсем. Попробуй ещё раз!"
            />
          </div>

          {error ? (
            <div
              role="alert"
              className="mt-4 rounded-control border border-error/30 bg-error-soft px-4 py-3 text-sm font-semibold text-error-text"
            >
              {error}
            </div>
          ) : null}
        </Card>

        {showHint ? (
          <Card
            padding="md"
            className="mt-5 border-secondary/50 bg-secondary-soft/60"
          >
            <div className="flex items-start gap-4">
              <AlyonaCharacter
                emotion="thinking"
                size="sm"
                className="hidden shrink-0 sm:block"
              />
              <div>
                <h2 className="font-heading text-lg font-bold text-ink">
                  Подсказка от Алёны
                </h2>
                <p className="mt-2 text-sm text-ink-muted">
                  {getHint(currentExample)}
                </p>
              </div>
            </div>
          </Card>
        ) : null}

        <p className="mt-6 text-center text-sm text-ink-muted">
          💡 Если ошибаешься — можно{" "}
          <Link
            href={`/child/${childId}/island/${multiplier}`}
            className="font-extrabold text-primary-active hover:underline"
          >
            повторить урок
          </Link>{" "}
          и вернуться к тренировке.
        </p>
      </div>
    </main>
  );
}
