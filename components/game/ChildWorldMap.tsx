"use client";

import Link from "next/link";
import { useEffect } from "react";

import { AlyonaCharacter } from "@/components/characters/AlyonaCharacter";
import { StarRating } from "@/components/game/StarRating";
import { IslandMap } from "@/components/IslandMap";
import { Card } from "@/components/ui/Card";
import { ISLAND_MULTIPLIERS } from "@/lib/islands";
import { getMnemonic } from "@/lib/mnemonics";
import { useProgressStore } from "@/lib/store";
import type { SubscriptionInfo } from "@/lib/subscription";
import { useSessionTracker } from "@/lib/useSessionTracker";

interface ChildWorldMapProps {
  childId: string;
  childName: string;
  currentMultiplier: number;
  totalStars: number;
  subscription: SubscriptionInfo | null;
}

export function ChildWorldMap({
  childId,
  childName,
  currentMultiplier,
  totalStars,
  subscription,
}: ChildWorldMapProps) {
  const setActiveChild = useProgressStore(
    (state) => state.setActiveChild,
  );

  useSessionTracker(childId);

  useEffect(() => {
    setActiveChild(childId);
  }, [childId, setActiveChild]);

  const maxStars = ISLAND_MULTIPLIERS.length * 3;
  const emotion =
    totalStars >= maxStars
      ? "celebrating"
      : totalStars > 0
        ? "excited"
        : "happy";
  const currentMnemonic = getMnemonic(Number(currentMultiplier));

  return (
    <main className="page-shell py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex min-h-touch items-center gap-2 rounded-pill px-3 text-sm font-extrabold text-white drop-shadow-md transition-colors duration-base hover:bg-white/15 hover:text-white"
        >
          <span aria-hidden="true">←</span>
          Все профили
        </Link>
        <p className="text-sm font-semibold text-white/90 drop-shadow-md">
          Твой прогресс сохраняется
        </p>
      </div>

      <Card
        padding="none"
        className="mt-5 overflow-hidden rounded-3xl border-4 border-purple-400 bg-gradient-to-br from-white to-purple-50 shadow-2xl shadow-purple-500/20"
      >
        <div className="grid md:grid-cols-[300px_1fr]">
          <div className="relative flex items-end justify-center overflow-hidden bg-primary-soft/70 px-4 pt-8 md:items-center">
            <div
              aria-hidden="true"
              className="absolute -left-10 top-6 h-32 w-32 rounded-full bg-secondary/30 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-8 right-2 h-28 w-28 rounded-full bg-success/20 blur-2xl"
            />
            <AlyonaCharacter
              emotion={emotion}
              size="lg"
              priority
              imageClassName="w-48 h-48 md:w-64 md:h-64"
              className="relative"
            />
          </div>

          <div className="p-6 sm:p-8">
            <h1 className="font-display text-2xl font-black uppercase text-purple-700 break-words sm:text-3xl md:text-4xl">
              Привет, {childName}!
            </h1>
            <h2 className="mt-2 font-display text-xl font-bold text-gray-700 md:text-2xl">
              Куда отправимся сегодня?
            </h2>
            <p className="mt-3 max-w-xl text-lg text-ink-muted">
              Выбирай остров, тренируй множитель и сражайся с
              драконом Нехочухой. За каждый остров можно собрать
              три звезды.
            </p>

            {currentMnemonic ? (
              <div className="mt-4 max-w-xl rounded-3xl border-4 border-purple-400 bg-gradient-to-r from-purple-200 to-pink-200 p-3 shadow-xl">
                <p className="text-caption font-bold uppercase tracking-[0.12em] text-primary-active">
                  Совет от Алёны
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {currentMnemonic.mapHint}
                </p>
              </div>
            ) : null}

            <dl className="mt-6 grid max-w-xl grid-cols-3 gap-3">
              <div className="rounded-2xl border-4 border-yellow-300 bg-gradient-to-br from-yellow-400 to-orange-500 p-3 text-center shadow-md">
                <dt className="font-display text-caption font-bold text-gray-900 drop-shadow-md">
                  Звёзды
                </dt>
                <dd className="mt-1 flex items-center justify-center gap-1 font-display text-xl font-extrabold text-gray-900 drop-shadow-md">
                  <span aria-hidden="true">★</span>
                  {totalStars}
                </dd>
              </div>
              <div className="rounded-2xl border-4 border-green-300 bg-gradient-to-br from-green-400 to-emerald-600 p-3 text-center shadow-md">
                <dt className="font-display text-caption font-bold text-gray-900 drop-shadow-md">
                  Островов
                </dt>
                <dd className="mt-1 font-display text-xl font-extrabold text-gray-900 drop-shadow-md">
                  {ISLAND_MULTIPLIERS.length}
                </dd>
              </div>
              <div className="rounded-2xl border-4 border-blue-300 bg-gradient-to-br from-blue-400 to-indigo-600 p-3 text-center shadow-md">
                <dt className="font-display text-caption font-bold text-white drop-shadow-md">
                  Сейчас
                </dt>
                <dd className="mt-1 font-display text-xl font-extrabold text-white drop-shadow-md">
                  ×{currentMultiplier}
                </dd>
              </div>
            </dl>

            {totalStars > 0 ? (
              <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-ink-muted">
                <StarRating value={Math.min(3, totalStars)} size="sm" />
                <span>
                  {totalStars >= maxStars
                    ? "Все острова пройдены! Ты настоящий мастер умножения."
                    : "Отличное начало! Продолжай собирать звёзды."}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </Card>

      <IslandMap
        childId={childId}
        currentMultiplier={currentMultiplier}
        totalStars={totalStars}
        subscription={subscription}
      />
    </main>
  );
}
