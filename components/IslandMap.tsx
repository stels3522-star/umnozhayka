"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { StarRating } from "@/components/game/StarRating";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { ISLAND_MULTIPLIERS, getIslandName } from "@/lib/islands";
import { playClick } from "@/lib/sounds";
import {
  isIslandUnlocked,
  isSubscriptionActive,
  type SubscriptionInfo,
} from "@/lib/subscription";
import { cn } from "@/lib/utils";

type IslandStatus = "locked" | "current" | "completed" | "available";

interface IslandProgress {
  id: string;
  multiplier: number;
  status: string;
}

interface IslandMapProps {
  childId: string;
  currentMultiplier: number;
  totalStars: number;
  /** null — демо-профиль, подписка не ограничивает карту. */
  subscription: SubscriptionInfo | null;
}

const STATUS_LABELS: Record<IslandStatus, string> = {
  available: "Доступен",
  completed: "Пройден",
  current: "Изучаем",
  locked: "Закрыт",
};

function getStarWord(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return "звезда";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return "звезды";
  }

  return "звёзд";
}

function getIslandStatus(
  progress: readonly IslandProgress[],
  multiplier: number,
  currentMultiplier: number,
): IslandStatus {
  const islandProgress = progress.find(
    (item) => item.multiplier === multiplier,
  );

  // Пройденный остров остаётся пройденным, даже если текущий множитель
  // уже ушёл вперёд.
  if (islandProgress?.status === "completed") return "completed";

  // У текущего множителя может ещё не быть строки в progress,
  // поэтому currentMultiplier проверяем до отсутствия записи.
  if (multiplier === currentMultiplier) return "current";

  return "locked";
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.3l-5.8 3.1 1.1-6.4-4.7-4.6 6.5-.9L12 2.6Z" />
    </svg>
  );
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 5.5v13l11-6.5-11-6.5Z" />
    </svg>
  );
}

function IslandTile({
  multiplier,
  status,
}: {
  multiplier: number;
  status: IslandStatus;
}) {
  const isCurrent = status === "current";
  const isCompleted = status === "completed";
  const isAvailable = status === "available";
  const isLocked = status === "locked";

  return (
    <Card
      padding="none"
      className={cn(
        "h-full overflow-hidden rounded-3xl border-4 border-purple-400 bg-white shadow-2xl shadow-purple-500/30",
        "transition-[box-shadow,border-color,transform] duration-base ease-out-soft",
        !isLocked &&
          "hover:scale-105 hover:border-purple-600 hover:shadow-purple-500/50 motion-reduce:hover:scale-100",
        isCurrent && "ring-4 ring-secondary/50",
        isCompleted && "ring-2 ring-success/40",
        isLocked && "opacity-70",
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-3 border-b p-4",
          isCurrent && "border-secondary/40 bg-secondary-soft",
          isCompleted && "border-success/30 bg-success-soft",
          isAvailable && "border-primary/20 bg-primary-soft/40",
          isLocked && "border-border/60 bg-surface-muted",
        )}
      >
        <p className="font-display text-h2 font-bold leading-none text-ink">
          ×{multiplier}
        </p>

        <span
          className={cn(
            "grid h-12 w-12 shrink-0 place-items-center rounded-full",
            isCurrent && "animate-pulse-soft bg-secondary text-ink",
            isCompleted && "bg-success text-white",
            isAvailable && "bg-primary-soft text-primary-active",
            isLocked && "bg-border/80 text-ink-muted",
          )}
        >
          {isCompleted ? (
            <CheckIcon className="h-6 w-6" />
          ) : isCurrent ? (
            <StarIcon className="h-6 w-6" />
          ) : isAvailable ? (
            <PlayIcon className="h-6 w-6" />
          ) : (
            <LockIcon className="h-5 w-5" />
          )}
        </span>
      </div>

      <div className="p-4">
        <h3 className="font-display text-lg font-bold leading-snug text-ink">
          Остров {getIslandName(multiplier)}
        </h3>
        <p
          className={cn(
            "mt-1 text-sm font-extrabold",
            isCompleted && "text-success-text",
            isCurrent && "text-primary-active",
            isAvailable && "text-primary-active",
            isLocked && "text-ink-muted",
          )}
        >
          {STATUS_LABELS[status]}
        </p>

        {isCompleted ? (
          <StarRating value={3} size="sm" className="mt-2" />
        ) : null}
      </div>
    </Card>
  );
}

/** Карта восьми островов ×2–×9 с прогрессом из PostgreSQL. */
export function IslandMap({
  childId,
  currentMultiplier,
  totalStars,
  subscription,
}: IslandMapProps) {
  const [progress, setProgress] = useState<IslandProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Демо-профили без родителя не ограничиваем. Для реального ребёнка
  // карта открыта только при действующей trial/active подписке.
  const subscriptionExpired =
    subscription !== null && !isSubscriptionActive(subscription);
  const subscriptionActive = subscription !== null && !subscriptionExpired;
  const paywallHref = subscription
    ? `/parent/settings?parentId=${subscription.parentId}#plans`
    : "/parent/settings#plans";

  useEffect(() => {
    const controller = new AbortController();

    async function loadProgress() {
      setLoading(true);
      setError(false);

      try {
        const response = await fetch(`/api/progress/${childId}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Progress request failed with status ${response.status}`,
          );
        }

        const data: unknown = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Unexpected progress response");
        }

        setProgress(data as IslandProgress[]);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Error loading island progress:", err);
        setError(true);
        setProgress([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProgress();

    return () => controller.abort();
  }, [childId, reloadKey]);

  return (
    <section aria-labelledby="island-map-title" className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="island-map-title" className="font-display text-h2">
            Карта островов
          </h2>
          <p className="mt-1 max-w-xl text-sm text-ink-muted">
            Восемь островов — от ×2 до ×9. Пройди все, чтобы стать
            мастером умножения.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-pill bg-secondary-soft px-4 py-2 ring-1 ring-secondary/40">
          <StarIcon className="h-5 w-5 text-secondary-active" />
          <span className="font-display text-lg font-extrabold text-ink">
            {totalStars}
          </span>
          <span className="text-sm font-semibold text-ink-muted">
            {getStarWord(totalStars)}
          </span>
        </div>
      </div>

      {subscriptionExpired ? (
        <div
          role="status"
          className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-card border border-secondary/50 bg-secondary-soft/70 p-4 sm:p-5"
        >
          <div>
            <p className="font-display text-lg font-bold text-ink">
              Подписка истекла
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Оформите годовую подписку за 990 ₽, чтобы открыть все
              острова. Сейчас доступен только остров ×2.
            </p>
          </div>
          <Link
            href={paywallHref}
            className={buttonVariants({
              size: "sm",
              className: "shrink-0",
            })}
          >
            Оформить
          </Link>
        </div>
      ) : null}

      <div className="mt-5 rounded-3xl border-4 border-white/70 bg-white/50 p-4 shadow-lg sm:p-6">
        {error ? (
          <div
            role="alert"
            className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-control border border-error/30 bg-error-soft px-4 py-3 text-sm font-semibold text-error-text"
          >
            <span>
              Не удалось загрузить прогресс. Острова могут отображаться
              неточно.
            </span>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="rounded-pill px-3 py-2 font-extrabold underline-offset-4 transition-colors duration-base hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
            >
              Повторить
            </button>
          </div>
        ) : null}

        {loading ? (
          <div
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            aria-busy="true"
            aria-live="polite"
          >
            {ISLAND_MULTIPLIERS.map((multiplier) => (
              <Card
                key={multiplier}
                padding="none"
                className="overflow-hidden rounded-3xl border-4 border-purple-400 bg-white shadow-2xl shadow-purple-500/30"
              >
                <div className="h-[88px] animate-pulse bg-surface-muted" />
                <div className="space-y-2 p-4">
                  <div className="h-5 w-28 rounded bg-surface-muted" />
                  <div className="h-4 w-20 rounded bg-surface-muted" />
                </div>
              </Card>
            ))}
            <p className="sr-only">Загрузка карты…</p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ISLAND_MULTIPLIERS.map((multiplier, index) => {
              const progressStatus = getIslandStatus(
                progress,
                multiplier,
                currentMultiplier,
              );
              // Без подписки оставляем только остров ×2: он всегда
              // доступен как бесплатное знакомство с игрой.
              const lockedBySubscription = !isIslandUnlocked(
                multiplier,
                subscription,
              );
              let status: IslandStatus = progressStatus;

              if (lockedBySubscription) {
                status = "locked";
              } else if (progressStatus === "locked") {
                if (subscriptionActive) {
                  // Действующая подписка открывает все острова, даже если
                  // ребёнок ещё не дошёл до них по программе.
                  status = "available";
                } else if (subscriptionExpired) {
                  // Без подписки ×2 остаётся бесплатным островом.
                  status = "current";
                }
              }

              const isLocked = status === "locked";

              return (
                <li
                  key={multiplier}
                  className={cn(
                    "animate-pop-in rounded-3xl motion-reduce:animate-none",
                    status === "current" && "glow-yellow",
                  )}
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  {lockedBySubscription ? (
                    <Link
                      href={paywallHref}
                      onClick={playClick}
                      title="Оформите подписку, чтобы открыть остров"
                      aria-label={`Остров ${getIslandName(multiplier)}, ×${multiplier}: закрыт. Оформить подписку`}
                      className="block h-full rounded-card focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
                    >
                      <IslandTile
                        multiplier={multiplier}
                        status={status}
                      />
                    </Link>
                  ) : isLocked ? (
                    <div
                      aria-disabled="true"
                      title="Сначала пройди предыдущий остров"
                      className="h-full cursor-not-allowed"
                    >
                      <IslandTile
                        multiplier={multiplier}
                        status={status}
                      />
                    </div>
                  ) : (
                    <Link
                      href={`/child/${childId}/island/${multiplier}`}
                      onClick={playClick}
                      aria-label={`Остров ${getIslandName(multiplier)}, ×${multiplier}: ${STATUS_LABELS[status].toLowerCase()}`}
                      aria-current={
                        status === "current" ? "step" : undefined
                      }
                      className="block h-full rounded-card transition-transform duration-200 ease-out hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                      <IslandTile
                        multiplier={multiplier}
                        status={status}
                      />
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mt-4 rounded-3xl border-4 border-purple-200 bg-white p-4 shadow-xl">
        <h3 className="font-display text-lg font-bold text-ink">
          Как играть
        </h3>
        <ul className="mt-2 grid gap-2 text-sm text-ink-muted sm:grid-cols-3">
          <li className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-1.5 h-3 w-3 shrink-0 rounded-full bg-secondary"
            />
            <span>Жёлтый остров — твой текущий уровень.</span>
          </li>
          <li className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-1.5 h-3 w-3 shrink-0 rounded-full bg-success"
            />
            <span>Зелёный — пройден, можно повторить.</span>
          </li>
          <li className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-1.5 h-3 w-3 shrink-0 rounded-full border border-ink-muted/40 bg-surface-muted"
            />
            <span>Серый — сначала пройди предыдущий.</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
