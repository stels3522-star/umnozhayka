"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { BossCharacter } from "@/components/characters/BossCharacter";
import { AnswerInput } from "@/components/game/AnswerInput";
import { ExampleCard } from "@/components/game/ExampleCard";
import { StarRating } from "@/components/game/StarRating";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { getChildById } from "@/lib/children";
import { useProgressStore } from "@/lib/store";
import {
  BOSS_HP,
  MAX_LIVES,
  QUESTIONS_PER_BATTLE,
  calculateBattleStars,
  checkAnswer,
  generateBattle,
} from "@/lib/utils";
import { cn } from "@/lib/utils/cn";
import type { AnswerStatus } from "@/types";

interface BattleSessionProps {
  childId: string;
  multiplier: number;
}

type Phase = "playing" | "victory" | "defeat";
type BossMood = "idle" | "hit" | "defeated";

/**
 * Битва с драконом: 10 примеров, 8 очков здоровья у босса
 * и 3 жизни у игрока. Каждый верный ответ снимает 1 HP.
 */
export function BattleSession({
  childId,
  multiplier,
}: BattleSessionProps) {
  const reduceMotion = useReducedMotion();
  const child = getChildById(childId);
  const finishBattle = useProgressStore(
    (state) => state.finishBattle,
  );

  const [attempt, setAttempt] = useState(0);
  const questions = useMemo(
    () =>
      generateBattle(
        multiplier,
        QUESTIONS_PER_BATTLE,
        multiplier * 2000 + attempt,
      ),
    [multiplier, attempt],
  );

  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<AnswerStatus>("idle");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [bossHp, setBossHp] = useState(BOSS_HP);
  const [bossMood, setBossMood] = useState<BossMood>("idle");
  const [phase, setPhase] = useState<Phase>("playing");

  const resultRecorded = useRef(false);
  const total = questions.length;
  const current = questions[index];
  const victoryStars = calculateBattleStars(lives);

  useEffect(() => {
    if (status !== "correct" || phase !== "playing") return;

    const timer = window.setTimeout(() => {
      if (bossHp <= 0) {
        setPhase("victory");
        return;
      }

      if (index + 1 >= total) {
        setPhase("defeat");
        return;
      }

      setIndex((value) => value + 1);
      setAnswer("");
      setStatus("idle");
      setBossMood("idle");
    }, 900);

    return () => window.clearTimeout(timer);
  }, [status, phase, bossHp, index, total]);

  useEffect(() => {
    if (status !== "wrong" || phase !== "playing") return;

    const timer = window.setTimeout(() => {
      if (lives <= 0 || index + 1 >= total) {
        setPhase("defeat");
        return;
      }

      setIndex((value) => value + 1);
      setAnswer("");
      setStatus("idle");
      setBossMood("idle");
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [status, phase, lives, index, total]);

  useEffect(() => {
    if (phase === "playing" || resultRecorded.current) return;

    resultRecorded.current = true;
    const victory = phase === "victory";

    finishBattle({
      childId,
      multiplier,
      score,
      total,
      stars: victory ? calculateBattleStars(lives) : 0,
      victory,
      finishedAt: new Date().toISOString(),
    });
  }, [
    phase,
    childId,
    multiplier,
    score,
    total,
    lives,
    finishBattle,
  ]);

  function handleSubmit() {
    if (!current || status !== "idle" || phase !== "playing") return;

    const isCorrect = checkAnswer(current, answer);

    if (isCorrect) {
      setScore((value) => value + 1);
      setBossHp((value) => Math.max(0, value - 1));
      setBossMood("hit");
      setStatus("correct");
      return;
    }

    setLives((value) => Math.max(0, value - 1));
    setStatus("wrong");
  }

  function restart() {
    resultRecorded.current = false;
    setAttempt((value) => value + 1);
    setIndex(0);
    setAnswer("");
    setStatus("idle");
    setScore(0);
    setLives(MAX_LIVES);
    setBossHp(BOSS_HP);
    setBossMood("idle");
    setPhase("playing");
  }

  if (phase !== "playing") {
    const victory = phase === "victory";

    return (
      <main className="page-shell py-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/child/${childId}`}
            className="inline-flex min-h-touch items-center gap-2 rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
          >
            <span aria-hidden="true">←</span>
            Карта островов
          </Link>
          <span className="inline-flex items-center rounded-pill bg-error-soft px-4 py-2 text-sm font-extrabold text-error-text">
            Битва · ×{multiplier}
          </span>
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="mx-auto mt-8 max-w-2xl"
        >
          <Card padding="lg" className="text-center">
            <BossCharacter
              mood={victory ? "defeated" : "idle"}
              className="w-40"
            />

            <p
              className={cn(
                "mt-2 text-sm font-extrabold uppercase tracking-[0.18em]",
                victory ? "text-success-text" : "text-error-text",
              )}
            >
              {victory ? "Победа!" : "Битва окончена"}
            </p>
            <h1 className="mt-2 text-h1">
              {victory
                ? "Дракон побеждён!"
                : "Дракон ещё не сдался"}
            </h1>

            {victory ? (
              <StarRating
                value={victoryStars}
                size="lg"
                className="mt-4 justify-center"
              />
            ) : (
              <p className="mt-4 text-lg text-ink-muted">
                Не расстраивайся: каждый бой делает тебя сильнее.
              </p>
            )}

            <p className="mt-3 text-lg text-ink-muted">
              Верных ответов:{" "}
              <span className="font-extrabold text-ink">
                {score} из {total}
              </span>
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button variant="secondary" size="md" onClick={restart}>
                Ещё раз
              </Button>
              <Link
                href={`/child/${childId}/learn/${multiplier}`}
                className={buttonVariants({
                  variant: "success",
                  size: "md",
                })}
              >
                Повторить урок
              </Link>
              <Link
                href={`/child/${childId}`}
                className={buttonVariants({ size: "md" })}
              >
                На карту
              </Link>
            </div>
          </Card>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="page-shell py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/child/${childId}`}
          className="inline-flex min-h-touch items-center gap-2 rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
        >
          <span aria-hidden="true">←</span>
          Карта островов
        </Link>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-pill bg-error-soft px-4 py-2 text-sm font-extrabold text-error-text">
            Битва · ×{multiplier}
          </span>
          <span className="inline-flex items-center rounded-pill bg-secondary-soft px-4 py-2 text-sm font-extrabold text-ink">
            Вопрос {index + 1}/{total}
          </span>
        </div>
      </div>

      <div className="mt-6">
        <h1 className="text-h1">Битва с драконом</h1>
        <p className="mt-2 max-w-2xl text-lg text-ink-muted">
          {child.name}, помоги Алёне победить Нехочуху: восемь
          верных ответов — и остров свободен.
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
        <Card
          padding="md"
          className="relative order-1 overflow-hidden border-success/30 lg:order-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-caption font-bold uppercase tracking-[0.14em] text-ink-muted">
                Босс острова ×{multiplier}
              </p>
              <h2 className="mt-1 font-heading text-xl font-bold text-ink">
                Дракон Нехочуха
              </h2>
            </div>

            <div
              role="img"
              aria-label={`Жизни: ${lives} из ${MAX_LIVES}`}
              className="flex gap-0.5 text-xl"
            >
              {Array.from({ length: MAX_LIVES }, (_, heartIndex) => (
                <span
                  key={heartIndex}
                  aria-hidden="true"
                  className={
                    heartIndex < lives ? "text-error" : "text-border"
                  }
                >
                  ♥
                </span>
              ))}
            </div>
          </div>

          <div className="relative">
            <BossCharacter
              mood={bossMood}
              className="mt-1 w-44 sm:w-52"
            />

            <AnimatePresence>
              {bossMood === "hit" ? (
                <motion.span
                  key="damage"
                  initial={{ opacity: 0, y: 0, scale: 0.8 }}
                  animate={{ opacity: 1, y: -26, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-8 top-8 rounded-pill bg-error px-3 py-1 font-heading text-lg font-extrabold text-white shadow-button"
                >
                  −1
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>

          <div className="mt-1">
            <div className="flex items-center justify-between gap-2 text-sm font-extrabold text-ink">
              <span>Здоровье дракона</span>
              <span>
                {bossHp}/{BOSS_HP}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Здоровье дракона"
              aria-valuemin={0}
              aria-valuemax={BOSS_HP}
              aria-valuenow={bossHp}
              className="mt-2 h-4 overflow-hidden rounded-pill bg-error-soft"
            >
              <div
                className="h-full rounded-pill bg-error transition-[width] duration-slow ease-out-soft"
                style={{ width: `${(bossHp / BOSS_HP) * 100}%` }}
              />
            </div>
          </div>

          <p className="mt-4 rounded-control bg-success-soft/70 p-3 text-sm text-ink-muted">
            Каждый верный ответ отнимает у дракона одно очко
            здоровья. Три ошибки — и битва проиграна.
          </p>
        </Card>

        <div className="order-2 lg:order-1">
          <ExampleCard
            key={current.id}
            example={current}
            index={index}
            total={total}
            status={status}
            revealAnswerOnWrong
          />

          <Card padding="md" className="mt-5">
            <AnswerInput
              value={answer}
              onValueChange={setAnswer}
              onSubmit={handleSubmit}
              disabled={status !== "idle"}
              status={status}
              buttonLabel={
                status === "correct"
                  ? "Точно в цель!"
                  : status === "wrong"
                    ? "Следующий…"
                    : "Ответить"
              }
              idleHint="Введи ответ и нажми «Ответить»."
              correctHint="Попадание! Дракон теряет одно очко здоровья."
              wrongHint="Промах. Правильный ответ — на карточке."
            />
          </Card>
        </div>
      </div>
    </main>
  );
}
