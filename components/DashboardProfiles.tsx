"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { gameButtonVariants } from "@/components/game-button-styles";
import { StarRating } from "@/components/game/StarRating";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { useProgressStore } from "@/lib/store";
import {
  cn,
  createEmptyChildProgress,
  formatLastActive,
  getChildStats,
} from "@/lib/utils";
import { accentOrder, accentStyles } from "@/lib/utils/accent";
import type { Accent } from "@/types";

interface ApiChild {
  id: string;
  name: string;
  age: number | null;
  grade: number | null;
  avatarKey: string | null;
  totalStars: number | null;
  currentMultiplier: number | null;
  createdAt: string | null;
}

const AVATAR_ACCENTS: Record<string, Accent> = {
  wizard: "primary",
  knight: "success",
  princess: "secondary",
  robot: "error",
};

const AVATAR_TAGLINES: Record<string, string> = {
  wizard: "Любит звёзды и загадки",
  knight: "Собирает рекорды и наклейки",
  princess: "Обожает красивые истории",
  robot: "Разбирает всё по деталям",
};

function getAccent(avatarKey: string | null, index: number): Accent {
  return (
    (avatarKey ? AVATAR_ACCENTS[avatarKey] : undefined) ??
    accentOrder[index % accentOrder.length]
  );
}

function getTagline(avatarKey: string | null): string {
  return (
    (avatarKey ? AVATAR_TAGLINES[avatarKey] : undefined) ??
    "Новый исследователь островов"
  );
}

function formatAge(age: number | null): string {
  if (age == null) return "Возраст не указан";

  const mod10 = age % 10;
  const mod100 = age % 100;

  if (mod10 === 1 && mod100 !== 11) return `${age} год`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${age} года`;
  }

  return `${age} лет`;
}

function formatGrade(grade: number | null): string {
  return grade == null ? "Класс не указан" : `${grade} класс`;
}

/** Карточки детей на экране выбора профиля. */
export function DashboardProfiles() {
  const [childProfiles, setChildProfiles] = useState<ApiChild[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const progressByChild = useProgressStore((state) => state.children);

  useEffect(() => {
    const controller = new AbortController();

    async function loadChildren() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/children", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data: unknown = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Unexpected API response");
        }

        setChildProfiles(data as ApiChild[]);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Error loading children:", err);
        setError("Не удалось загрузить профили детей.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadChildren();

    return () => controller.abort();
  }, [reloadKey]);

  if (loading) {
    return (
      <div
        className="mt-8 grid gap-5 sm:grid-cols-2"
        aria-busy="true"
        aria-live="polite"
      >
        {[0, 1].map((index) => (
          <Card key={index} className="border-border/70">
            <div className="animate-pulse">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 rounded-2xl bg-surface-muted" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-6 w-32 rounded bg-surface-muted" />
                  <div className="h-4 w-24 rounded bg-surface-muted" />
                  <div className="h-4 w-40 rounded bg-surface-muted" />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2">
                {[0, 1, 2].map((item) => (
                  <div
                    key={item}
                    className="h-16 rounded-control bg-surface-muted"
                  />
                ))}
              </div>

              <div className="mt-4 h-5 w-32 rounded bg-surface-muted" />
              <div className="mt-5 h-12 rounded-control bg-surface-muted" />
            </div>
          </Card>
        ))}
        <span className="sr-only">Загрузка профилей…</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="mt-8 border-dashed border-error/30 bg-error-soft/40 text-center">
        <p className="font-heading text-xl font-bold text-ink">
          Не удалось загрузить профили
        </p>
        <p className="mt-2 text-sm text-ink-muted">{error}</p>
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className={buttonVariants({
            variant: "secondary",
            className: "mt-5",
          })}
        >
          Повторить
        </button>
      </Card>
    );
  }

  if (childProfiles.length === 0) {
    return (
      <Card className="mt-8 border-dashed border-primary/30 bg-primary-soft/40 text-center">
        <p className="font-heading text-xl font-bold text-ink">
          Пока нет профилей детей
        </p>
        <p className="mt-2 text-sm text-ink-muted">
          Создайте профиль ребёнка в родительском кабинете — и он появится
          здесь.
        </p>
        <Link
          href="/parent/settings"
          className={buttonVariants({
            variant: "secondary",
            className: "mt-5",
          })}
        >
          В родительский кабинет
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
        const accent = getAccent(child.avatarKey, index);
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
                    {formatGrade(child.grade)} · {formatAge(child.age)}
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {getTagline(child.avatarKey)}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl border-4 border-yellow-300 bg-gradient-to-br from-yellow-400 to-orange-500 p-2.5 shadow-md">
                  <p className="font-display text-caption font-bold text-white">
                    Звёзды
                  </p>
                  <p className="mt-0.5 font-display text-lg font-extrabold text-white drop-shadow-sm">
                    {totalStars}
                  </p>
                </div>
                <div className="rounded-2xl border-4 border-green-300 bg-gradient-to-br from-green-400 to-emerald-600 p-2.5 shadow-md">
                  <p className="font-display text-caption font-bold text-white">
                    Освоено
                  </p>
                  <p className="mt-0.5 font-display text-lg font-extrabold text-white drop-shadow-sm">
                    {stats.mastered}/10
                  </p>
                </div>
                <div className="rounded-2xl border-4 border-blue-300 bg-gradient-to-br from-blue-400 to-indigo-600 p-2.5 shadow-md">
                  <p className="font-display text-caption font-bold text-white">
                    Точность
                  </p>
                  <p className="mt-0.5 font-display text-lg font-extrabold text-white drop-shadow-sm">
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
