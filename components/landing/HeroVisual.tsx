"use client";

import { motion, useReducedMotion } from "framer-motion";

import { AlyonaCharacter } from "@/components/characters/AlyonaCharacter";
import { StarRating } from "@/components/game/StarRating";
import { Card } from "@/components/ui/Card";

export function HeroVisual() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div
        aria-hidden="true"
        className="absolute -left-6 top-10 h-40 w-40 rounded-full bg-secondary/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-4 bottom-8 h-44 w-44 rounded-full bg-primary/15 blur-3xl"
      />

      <Card
        padding="none"
        className="glow-pink relative overflow-hidden border-border/60 bg-gradient-to-br from-primary-soft via-surface to-secondary-soft"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-pill bg-surface/90 px-3 py-1.5 text-sm font-extrabold text-primary-active shadow-soft">
              Остров ×7
            </span>
            <span className="inline-flex items-center gap-1 rounded-pill bg-surface/90 px-3 py-1.5 text-sm font-extrabold text-ink shadow-soft">
              <span aria-hidden="true" className="text-secondary-active">
                ★
              </span>
              2/3
            </span>
          </div>

          <AlyonaCharacter
            emotion="excited"
            size="md"
            priority
            className="mt-2"
          />

          <div className="rounded-card border border-border/60 bg-surface p-4 text-center shadow-card">
            <p className="text-caption font-extrabold uppercase tracking-[0.16em] text-ink-muted">
              Сколько будет?
            </p>
            <p className="math-expression mt-1">
              7 × 8 ={" "}
              <span className="text-success-text">56</span>
            </p>
            <div className="mt-2 flex items-center justify-center gap-2">
              <StarRating value={2} size="sm" />
              <span className="text-sm font-bold text-success-text">
                Верно!
              </span>
            </div>
          </div>
        </div>
      </Card>

      <motion.div
        aria-hidden="true"
        animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
        transition={
          reduceMotion
            ? undefined
            : {
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.4,
              }
        }
        className="absolute -left-3 top-28 hidden rounded-control bg-surface px-4 py-3 shadow-lifted sm:block"
      >
        <p className="text-caption font-bold text-ink-muted">Множитель</p>
        <p className="font-heading text-2xl font-extrabold text-primary-active">
          ×3
        </p>
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
        transition={
          reduceMotion
            ? undefined
            : {
                duration: 4.2,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1.1,
              }
        }
        className="absolute -bottom-4 right-2 hidden rounded-pill bg-success px-4 py-2 font-heading text-sm font-extrabold text-ink shadow-button-success sm:block"
      >
        Дракон ждёт!
      </motion.div>
    </div>
  );
}
