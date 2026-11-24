"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { AlyonaCharacter } from "@/components/characters/AlyonaCharacter";
import { MultiplicationVisual } from "@/components/MultiplicationVisual";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getIslandTitle } from "@/lib/islands";
import { isUuid } from "@/lib/utils";

const TOTAL_EXAMPLES = 10;

interface IslandLessonProps {
  childId: string;
  multiplier: number;
}

interface ProgressRow {
  multiplier: number;
  masteredResults: number[];
}

function getTip(multiplier: number, multiplicand: number): string {
  const result = multiplier * multiplicand;

  switch (multiplier) {
    case 2:
      return `Умножение на 2 — это сложение числа с самим собой: ${multiplicand} + ${multiplicand} = ${result}.`;
    case 3:
      return `Умножение на 3 — это три одинаковые группы: ${multiplicand} + ${multiplicand} + ${multiplicand} = ${result}.`;
    case 5:
      return "Умножение на 5 всегда заканчивается на 0 или 5.";
    case 9: {
      const digitSum = String(result)
        .split("")
        .reduce((sum, digit) => sum + Number(digit), 0);

      return `Умножение на 9: сумма цифр результата равна 9. Проверь: ${result} → ${digitSum}.`;
    }
    default:
      return `Запомни: ${multiplier} × ${multiplicand} = ${result}.`;
  }
}

/** Экран изучения острова: наглядные примеры и сохранение прогресса. */
export function IslandLesson({
  childId,
  multiplier,
}: IslandLessonProps) {
  const router = useRouter();
  const canPersist = isUuid(childId);

  const [currentExample, setCurrentExample] = useState(1);
  const [mastered, setMastered] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!canPersist) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadProgress() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/progress/${childId}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Не удалось загрузить прогресс (${response.status}).`,
          );
        }

        const data: unknown = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Сервер вернул неожиданный ответ.");
        }

        const row = (data as ProgressRow[]).find(
          (item) => item.multiplier === multiplier,
        );

        setMastered(
          Array.isArray(row?.masteredResults)
            ? row.masteredResults.filter((value) =>
                Number.isInteger(value),
              )
            : [],
        );
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Error loading lesson progress:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Не удалось загрузить прогресс.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProgress();

    return () => controller.abort();
  }, [canPersist, childId, multiplier]);

  const multiplicand = currentExample;
  const result = multiplier * multiplicand;
  const masteredCount = Math.min(mastered.length, TOTAL_EXAMPLES);
  const progressPercent = Math.round(
    (masteredCount / TOTAL_EXAMPLES) * 100,
  );
  const islandTitle = getIslandTitle(multiplier);

  async function handleNext() {
    if (saving) return;

    setSaving(true);
    setError(null);

    try {
      if (canPersist) {
        const response = await fetch("/api/progress/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            childId,
            multiplier,
            exampleResult: result,
            isCorrect: true,
          }),
        });

        const data: unknown = await response.json().catch(() => null);

        if (!response.ok) {
          const message =
            data &&
            typeof data === "object" &&
            "error" in data &&
            typeof data.error === "string"
              ? data.error
              : `Не удалось сохранить прогресс (${response.status}).`;

          throw new Error(message);
        }

        if (
          data &&
          typeof data === "object" &&
          "masteredResults" in data &&
          Array.isArray(data.masteredResults)
        ) {
          setMastered(
            data.masteredResults.filter(
              (value): value is number =>
                typeof value === "number" &&
                Number.isInteger(value),
            ),
          );
        } else if (!mastered.includes(result)) {
          setMastered((values) => [...values, result]);
        }
      } else if (!mastered.includes(result)) {
        setMastered((values) => [...values, result]);
      }

      if (currentExample < TOTAL_EXAMPLES) {
        setCurrentExample((value) => value + 1);
      } else {
        router.push(
          `/child/${childId}/island/${multiplier}/practice`,
        );
      }
    } catch (err) {
      console.error("Error saving lesson progress:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось сохранить прогресс.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-shell py-8 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/child/${childId}`}
            className="inline-flex min-h-touch items-center gap-2 rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
          >
            <span aria-hidden="true">←</span>
            К карте островов
          </Link>
          <span className="inline-flex items-center rounded-pill bg-primary-soft px-4 py-2 text-sm font-extrabold text-primary-active">
            Урок · ×{multiplier}
          </span>
        </div>

        <Card
          padding="lg"
          className="mt-5 border-primary/20 bg-primary-soft/40"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
                Изучение умножения
              </p>
              <h1 className="mt-2 text-h1">
                Остров {islandTitle} — Урок {currentExample}
              </h1>
              <p className="mt-2 max-w-xl text-lg text-ink-muted">
                Рассмотри пример, посчитай предметы и переходи к
                следующему. Так умножение становится понятным.
              </p>
            </div>

            <span className="inline-flex items-center rounded-control bg-surface px-4 py-3 font-heading text-h2 font-extrabold text-primary-active shadow-soft">
              ×{multiplier}
            </span>
          </div>

          <div className="mt-5">
            {loading ? (
              <div
                aria-busy="true"
                className="h-3 animate-pulse rounded-pill bg-surface"
              />
            ) : (
              <div
                role="progressbar"
                aria-label="Освоено примеров"
                aria-valuemin={0}
                aria-valuemax={TOTAL_EXAMPLES}
                aria-valuenow={masteredCount}
                aria-valuetext={`${masteredCount} из ${TOTAL_EXAMPLES}`}
                className="h-3 overflow-hidden rounded-pill bg-surface"
              >
                <div
                  className="h-full rounded-pill bg-primary transition-[width] duration-500 ease-out-soft"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-ink-muted">
              <span aria-live="polite">
                {loading
                  ? "Загрузка прогресса…"
                  : `Освоено: ${masteredCount} из ${TOTAL_EXAMPLES}`}
              </span>
              <span>{loading ? "" : `${progressPercent}%`}</span>
            </div>
          </div>
        </Card>

        <div className="mt-6">
          <MultiplicationVisual
            multiplier={multiplier}
            multiplicand={multiplicand}
            result={result}
          />
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-5 rounded-control border border-error/30 bg-error-soft px-4 py-3 text-sm font-semibold text-error-text"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-6 flex flex-col items-center gap-3">
          <Button
            size="lg"
            loading={saving}
            onClick={handleNext}
            rightIcon={<span aria-hidden="true">→</span>}
          >
            {currentExample < TOTAL_EXAMPLES
              ? "Следующий пример"
              : "Перейти к тренировке"}
          </Button>
          <p className="text-center text-sm text-ink-muted">
            {currentExample < TOTAL_EXAMPLES
              ? "Рассмотри пример и нажми кнопку, когда будешь готов."
              : "Ты изучил все примеры этого острова!"}
          </p>
        </div>

        <Card
          padding="md"
          className="mt-8 border-secondary/40 bg-secondary-soft/60"
        >
          <div className="flex items-start gap-4">
            <AlyonaCharacter
              emotion="thinking"
              size="sm"
              className="hidden shrink-0 sm:block"
            />
            <div>
              <h2 className="font-heading text-lg font-bold text-ink">
                Совет от Алёны
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                {getTip(multiplier, multiplicand)}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </main>
  );
}
