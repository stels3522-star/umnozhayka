"use client";

import Link from "next/link";

import { gameButtonVariants } from "@/components/game-button-styles";
import { StarRating } from "@/components/game/StarRating";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import {
  childAccent,
  childTagline,
  formatChildAge,
  formatChildGrade,
  type ChildSummary,
} from "@/lib/children";
import { useProgressStore } from "@/lib/store";
import {
  cn,
  createEmptyChildProgress,
  formatLastActive,
  getChildStats,
} from "@/lib/utils";
import { accentStyles } from "@/lib/utils/accent";

interface DashboardProfilesProps {
  childProfiles: ChildSummary[];
}

/** Карточки детей на экране выбора профиля. */
export function DashboardProfiles({
  childProfiles,
}: DashboardProfilesProps) {
  const progressByChild = useProgressStore((state) => state.children);

  if (childProfiles.length === 0) {
    return (
      <Card className="mt-8 border-dashed border-primary/30 bg-primary-soft/40 text-center">
        <p className="font-heading text-xl font-bold text-ink">
          Пока нет профилей детей
        </p>
        <p className="mt-2 text-sm text-ink-muted">
          Добавьте первый профиль — и он появится здесь.
        </p>
        <Link
          href="/onboarding"
          className={buttonVariants({
            variant: "secondary",
            className: "mt-5",
          })}
        >
          Добавить ребёнка
        </Link>
      </Card>
    );
  }

  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2">
      {childProfiles.map((child, index) => {
        const progress =
          progressByChild[child.id] ?? createEmptyChildProgress(child.id);
        const stats = getChildStats(progress);
        const totalStars = child.totalStars ?? stats.totalStars;
        const accent = childAccent(child.avatarKey, index);
        const palette = accentStyles[accent];

        return (
          <Link
            key={child.id}
            href={`/child/${child.id}`}
            className="group block h-full rounded-card focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
          >
            <Card
              interactive
              className="flex h-full flex-col border-border/70 hover:-translate-y-2"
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
                    {formatChildGrade(child.grade)} ·{" "}
                    {formatChildAge(child.age)}
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {childTagline(child.avatarKey)}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl border-4 border-yellow-300 bg-gradient-to-br from-yellow-400 to-orange-500 p-2.5 shadow-md">
                  <p className="font-display text-caption font-bold text-gray-900 drop-shadow-md">
                    Звёзды
                  </p>
                  <p className="mt-0.5 font-display text-lg font-extrabold text-gray-900 drop-shadow-md">
                    {totalStars}
                  </p>
                </div>
                <div className="rounded-2xl border-4 border-green-300 bg-gradient-to-br from-green-400 to-emerald-600 p-2.5 shadow-md">
                  <p className="font-display text-caption font-bold text-gray-900 drop-shadow-md">
                    Освоено
                  </p>
                  <p className="mt-0.5 font-display text-lg font-extrabold text-gray-900 drop-shadow-md">
                    {stats.mastered}/10
                  </p>
                </div>
                <div className="rounded-2xl border-4 border-blue-300 bg-gradient-to-br from-blue-400 to-indigo-600 p-2.5 shadow-md">
                  <p className="font-display text-caption font-bold text-white drop-shadow-md">
                    Точность
                  </p>
                  <p className="mt-0.5 font-display text-lg font-extrabold text-white drop-shadow-md">
                    {stats.answered > 0 ? `${stats.accuracy}%` : "—"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <StarRating
                  value={Math.min(3, Math.ceil(totalStars / 10))}
                  size="sm"
                />
                <span className="text-caption font-semibold text-ink-muted">
                  {formatLastActive(progress.lastActiveAt)}
                </span>
              </div>

              <div className="mt-auto pt-5">
                <span
                  className={gameButtonVariants({
                    fullWidth: true,
                    size: "md",
                  })}
                >
                  {totalStars > 0 || stats.answered > 0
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
