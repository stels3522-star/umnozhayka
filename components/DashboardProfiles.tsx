"use client";

import Link from "next/link";

import { StarRating } from "@/components/game/StarRating";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { CHILDREN } from "@/lib/children";
import { useProgressStore } from "@/lib/store";
import {
  cn,
  createEmptyChildProgress,
  formatLastActive,
  getChildStats,
} from "@/lib/utils";
import { accentStyles } from "@/lib/utils/accent";

/** Карточки детей на экране выбора профиля. */
export function DashboardProfiles() {
  const children = useProgressStore((state) => state.children);

  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2">
      {CHILDREN.map((child) => {
        const progress =
          children[child.id] ?? createEmptyChildProgress(child.id);
        const stats = getChildStats(progress);
        const palette = accentStyles[child.accent];

        return (
          <Link
            key={child.id}
            href={`/child/${child.id}`}
            className="group block h-full rounded-card focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
          >
            <Card
              interactive
              className="flex h-full flex-col border-border/70"
            >
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid h-16 w-16 shrink-0 place-items-center rounded-2xl font-heading text-3xl font-extrabold",
                    palette.soft,
                    palette.text,
                  )}
                >
                  {child.name.slice(0, 1)}
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-2xl font-bold leading-tight text-ink">
                    {child.name}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink-muted">
                    {child.grade} · {child.age} лет
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {child.tagline}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-control bg-secondary-soft p-2.5">
                  <p className="text-caption font-bold text-ink-muted">
                    Звёзды
                  </p>
                  <p className="mt-0.5 font-heading text-lg font-extrabold text-ink">
                    {stats.totalStars}
                  </p>
                </div>
                <div className="rounded-control bg-success-soft p-2.5">
                  <p className="text-caption font-bold text-ink-muted">
                    Освоено
                  </p>
                  <p className="mt-0.5 font-heading text-lg font-extrabold text-ink">
                    {stats.mastered}/10
                  </p>
                </div>
                <div className="rounded-control bg-primary-soft p-2.5">
                  <p className="text-caption font-bold text-ink-muted">
                    Точность
                  </p>
                  <p className="mt-0.5 font-heading text-lg font-extrabold text-ink">
                    {stats.answered > 0 ? `${stats.accuracy}%` : "—"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <StarRating
                  value={Math.min(3, Math.ceil(stats.totalStars / 10))}
                  size="sm"
                />
                <span className="text-caption font-semibold text-ink-muted">
                  {formatLastActive(progress.lastActiveAt)}
                </span>
              </div>

              <div className="mt-auto pt-5">
                <span
                  className={buttonVariants({
                    fullWidth: true,
                    size: "md",
                  })}
                >
                  {stats.answered > 0
                    ? "Продолжить приключение"
                    : "Начать приключение"}
                </span>
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
