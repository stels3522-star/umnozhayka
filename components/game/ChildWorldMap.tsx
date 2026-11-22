"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect } from "react";

import { AlyonaCharacter } from "@/components/characters/AlyonaCharacter";
import { IslandCard } from "@/components/game/IslandCard";
import { StarRating } from "@/components/game/StarRating";
import { Card } from "@/components/ui/Card";
import { getChildById } from "@/lib/children";
import { useProgressStore } from "@/lib/store";
import {
  MULTIPLIERS,
  createEmptyChildProgress,
  createEmptyMultiplierProgress,
  getChildStats,
} from "@/lib/utils";

interface ChildWorldMapProps {
  childId: string;
}

export function ChildWorldMap({ childId }: ChildWorldMapProps) {
  const reduceMotion = useReducedMotion();
  const child = getChildById(childId);
  const setActiveChild = useProgressStore(
    (state) => state.setActiveChild,
  );
  const storedProgress = useProgressStore(
    (state) => state.children[childId],
  );
  const progress = storedProgress ?? createEmptyChildProgress(childId);
  const stats = getChildStats(progress);

  useEffect(() => {
    setActiveChild(childId);
  }, [childId, setActiveChild]);

  const emotion =
    stats.mastered === MULTIPLIERS.length
      ? "celebrating"
      : stats.totalStars > 0
        ? "excited"
        : "happy";

  return (
    <main className="page-shell py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex min-h-touch items-center gap-2 rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
        >
          <span aria-hidden="true">←</span>
          Все профили
        </Link>
        <p className="text-sm font-semibold text-ink-muted">
          Прогресс сохраняется на этом устройстве
        </p>
      </div>

      <Card
        padding="none"
        className="mt-5 overflow-hidden border-border/60"
      >
        <div className="grid md:grid-cols-[300px_1fr]">
          <div className="relative flex items-end justify-center overflow-hidden bg-primary-soft/70 px-6 pt-8 md:items-center">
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
              size="sm"
              className="relative"
            />
          </div>

          <div className="p-6 sm:p-8">
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
              Привет, {child.name}!
            </p>
            <h1 className="mt-2 text-h1">
              Куда отправимся сегодня?
            </h1>
            <p className="mt-3 max-w-xl text-lg text-ink-muted">
              Выбирай остров, тренируй множитель и сражайся с
              драконом Нехочухой. За каждый остров можно собрать
              три звезды.
            </p>

            <dl className="mt-6 grid max-w-xl grid-cols-3 gap-3">
              <div className="rounded-control bg-secondary-soft p-3 text-center">
                <dt className="text-caption font-bold text-ink-muted">
                  Звёзды
                </dt>
                <dd className="mt-1 flex items-center justify-center gap-1 font-heading text-xl font-extrabold text-ink">
                  <span aria-hidden="true">★</span>
                  {stats.totalStars}
                </dd>
              </div>
              <div className="rounded-control bg-success-soft p-3 text-center">
                <dt className="text-caption font-bold text-ink-muted">
                  Освоено
                </dt>
                <dd className="mt-1 font-heading text-xl font-extrabold text-ink">
                  {stats.mastered}/10
                </dd>
              </div>
              <div className="rounded-control bg-primary-soft p-3 text-center">
                <dt className="text-caption font-bold text-ink-muted">
                  Точность
                </dt>
                <dd className="mt-1 font-heading text-xl font-extrabold text-ink">
                  {stats.answered > 0 ? `${stats.accuracy}%` : "—"}
                </dd>
              </div>
            </dl>

            {stats.totalStars > 0 ? (
              <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-ink-muted">
                <StarRating value={Math.min(3, stats.totalStars)} size="sm" />
                <span>Отличное начало! Продолжай собирать звёзды.</span>
              </div>
            ) : null}
          </div>
        </div>
      </Card>

      <section aria-labelledby="islands-title" className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="islands-title" className="text-h2">
              Карта островов
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Десять островов — от ×1 до ×10
            </p>
          </div>
          <p className="text-sm font-semibold text-ink-muted">
            Сначала урок, потом битва
          </p>
        </div>

        <div className="map-grid mt-5 rounded-card border border-border/60 bg-surface-muted/60 p-4 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {MULTIPLIERS.map((multiplier, index) => {
              const islandProgress =
                progress.multipliers[multiplier] ??
                createEmptyMultiplierProgress(multiplier);

              return (
                <motion.div
                  key={multiplier}
                  initial={
                    reduceMotion ? false : { opacity: 0, y: 16 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: reduceMotion ? 0 : index * 0.035,
                    ease: "easeOut",
                  }}
                >
                  <IslandCard
                    childId={childId}
                    progress={islandProgress}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
