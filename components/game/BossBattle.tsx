"use client";

import { motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  BossCharacter,
  type BossMood,
} from "@/components/characters/BossCharacter";
import { AnswerInput } from "@/components/game/AnswerInput";
import { StarRating } from "@/components/game/StarRating";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { getIslandTitle } from "@/lib/islands";
import {
  playClick,
  playCorrect,
  playVictory,
  playWrong,
} from "@/lib/sounds";
import { isUuid, cn } from "@/lib/utils";
import type { AnswerStatus } from "@/types";

const CORRECT_DELAY = 1000;
const WRONG_DELAY = 2000;
const HP_RESTORE = 10;

interface BossBattleProps {
  childId: string;
  multiplier: number;
}

interface BossExample {
  id: string;
  multiplier: number;
  multiplicand: number;
  result: number;
}

interface BossResponse {
  examples: BossExample[];
  totalExamples: number;
}

interface VictoryData {
  starsEarned: number;
  totalStars: number;
  nextMultiplier: number;
  hasNextIsland: boolean;
}

function isBossExample(value: unknown): value is BossExample {
  if (!value || typeof value !== "object") return false;

  const example = value as Record<string, unknown>;

  return (
    typeof example.id === "string" &&
    typeof example.multiplier === "number" &&
    typeof example.multiplicand === "number" &&
    typeof example.result === "number"
  );
}

function isBossResponse(value: unknown): value is BossResponse {
  if (!value || typeof value !== "object") return false;

  const response = value as Record<string, unknown>;

  return (
    Array.isArray(response.examples) &&
    response.examples.every(isBossExample) &&
    typeof response.totalExamples === "number"
  );
}

function isVictoryData(value: unknown): value is VictoryData {
  if (!value || typeof value !== "object") return false;

  const data = value as Record<string, unknown>;

  return (
    typeof data.starsEarned === "number" &&
    typeof data.totalStars === "number" &&
    typeof data.nextMultiplier === "number" &&
    typeof data.hasNextIsland === "boolean"
  );
}

function getCorrectMessage(): string {
  const messages = [
    "Отличный удар! Дракон отступает!",
    "Прямо в цель! Так держать!",
    "Верно! Дракон теряет силы!",
    "Здорово! Ещё один точный удар!",
  ];

  return messages[Math.floor(Math.random() * messages.length)];
}

function getEncouragement(): string {
  const messages = [
    "Не сдавайся! Дракон силён, но ты сильнее!",
    "Давай ещё раз! У тебя получится!",
    "Алёна верит в тебя! Попробуй снова.",
    "Ой, дракон хитрый! Но мы его одолеем!",
    "Это сложный пример, но ты справишься!",
  ];

  return messages[Math.floor(Math.random() * messages.length)];
}

/** Битва с драконом: 7 случайных примеров, HP босса и награда за победу. */
export function BossBattle({
  childId,
  multiplier,
}: BossBattleProps) {
  const reduceMotion = useReducedMotion();
  const canPersist = isUuid(childId);

  const [examples, setExamples] = useState<BossExample[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<
    "idle" | "correct" | "wrong" | "victory"
  >("idle");
  const [bossHp, setBossHp] = useState(100);
  const [alyonaMessage, setAlyonaMessage] = useState(
    "Я рядом! Дракон Нехочуха боится смелых.",
  );
  const [victoryData, setVictoryData] =
    useState<VictoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [dragonAnim, setDragonAnim] = useState<
    "idle" | "hit" | "attack"
  >("idle");
  const dragonAnimTimer = useRef<number | null>(null);
  const victorySoundPlayed = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBoss() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/boss/${childId}/${multiplier}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(
            `Не удалось призвать дракона (${response.status}).`,
          );
        }

        const data: unknown = await response.json();

        if (!isBossResponse(data)) {
          throw new Error("Сервер вернул неожиданный ответ.");
        }

        if (data.examples.length === 0) {
          throw new Error("Нет примеров для битвы.");
        }

        setExamples(data.examples);
        setCurrentIndex(0);
        setAnswer("");
        setFeedback("idle");
        setBossHp(100);
        setVictoryData(null);
        setDragonAnim("idle");
        victorySoundPlayed.current = false;
        setAlyonaMessage(
          "Я рядом! Дракон Нехочуха боится смелых.",
        );
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Error loading boss battle:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Не удалось призвать дракона.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadBoss();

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

  const completeBattle = useCallback(async () => {
    if (!reduceMotion) {
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 },
        colors: ["#FFD93D", "#6C5CE7", "#FD79A8", "#00B894"],
      });
      window.setTimeout(() => {
        confetti({
          particleCount: 100,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
        });
      }, 500);
      window.setTimeout(() => {
        confetti({
          particleCount: 100,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
        });
      }, 500);
    }

    if (!victorySoundPlayed.current) {
      victorySoundPlayed.current = true;
      playVictory();
    }

    setFeedback("victory");
    setBossHp(0);
    setAlyonaMessage("Ты победил! Я горжусь тобой!");
    setError(null);

    if (!canPersist) {
      setVictoryData({
        starsEarned: 3,
        totalStars: 0,
        nextMultiplier: Math.min(multiplier + 1, 9),
        hasNextIsland: multiplier < 9,
      });
      return;
    }

    try {
      const response = await fetch("/api/boss/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childId, multiplier }),
      });

      if (!response.ok) {
        throw new Error(
          `Не удалось сохранить победу (${response.status}).`,
        );
      }

      const data: unknown = await response.json();

      if (!isVictoryData(data)) {
        throw new Error("Сервер вернул неожиданный ответ.");
      }

      setVictoryData(data);
    } catch (err) {
      console.error("Error completing boss battle:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось сохранить победу.",
      );
    }
  }, [canPersist, childId, multiplier, reduceMotion]);

  useEffect(() => {
    if (feedback === "correct") {
      const timer = window.setTimeout(() => {
        if (currentIndex + 1 < examples.length) {
          setCurrentIndex((value) => value + 1);
          setAnswer("");
          setFeedback("idle");
          setAlyonaMessage("Отличный удар! Продолжай!");
          return;
        }

        void completeBattle();
      }, CORRECT_DELAY);

      return () => window.clearTimeout(timer);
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
    completeBattle,
  ]);

  useEffect(() => {
    return () => {
      if (dragonAnimTimer.current !== null) {
        window.clearTimeout(dragonAnimTimer.current);
      }
    };
  }, []);

  function playDragonAnimation(animation: "hit" | "attack") {
    if (dragonAnimTimer.current !== null) {
      window.clearTimeout(dragonAnimTimer.current);
    }

    setDragonAnim(animation);
    dragonAnimTimer.current = window.setTimeout(() => {
      setDragonAnim("idle");
      dragonAnimTimer.current = null;
    }, animation === "hit" ? 500 : 400);
  }

  function handleSubmit() {
    if (!currentExample || feedback !== "idle") {
      return;
    }

    const numericAnswer = Number(answer);

    if (!Number.isFinite(numericAnswer)) {
      return;
    }

    const isCorrect = numericAnswer === currentExample.result;

    if (isCorrect) {
      playCorrect();
      setFeedback("correct");
      setAlyonaMessage(getCorrectMessage());
      setBossHp((value) =>
        Math.max(
          0,
          value - Math.ceil(100 / Math.max(1, examples.length)),
        ),
      );
      playDragonAnimation("hit");
      return;
    }

    playWrong();
    setFeedback("wrong");
    setAlyonaMessage(getEncouragement());
    setBossHp((value) => Math.min(100, value + HP_RESTORE));
    playDragonAnimation("attack");

    if (canPersist) {
      void fetch("/api/boss/mistake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childId,
          multiplier,
          exampleResult: currentExample.result,
        }),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(
              `Mistake request failed with status ${response.status}`,
            );
          }
        })
        .catch((err) => {
          console.error("Error recording boss mistake:", err);
        });
    }
  }

  if (loading) {
    return (
      <main className="page-shell py-8 sm:py-12">
        <div className="mx-auto max-w-2xl">
          <div className="glow-purple rounded-3xl">
            <Card
              padding="lg"
              className="overflow-hidden border-4 border-yellow-400 bg-gradient-to-br from-purple-700 via-pink-600 to-red-500 text-center text-white shadow-2xl shadow-purple-500/50"
            >
              <BossCharacter
                mood="idle"
                imageClassName="w-56 h-56"
              />
              <p
                aria-busy="true"
                className="mt-4 text-lg font-bold text-white/85"
              >
                Призываем дракона…
              </p>
              <div className="mx-auto mt-4 h-3 w-40 animate-pulse rounded-pill bg-white/20" />
            </Card>
          </div>
        </div>
      </main>
    );
  }

  if (feedback === "victory") {
    return (
      <main className="page-shell py-8 sm:py-12">
        <div className="mx-auto max-w-2xl">
          {victoryData ? (
            <Card
              padding="lg"
              className="overflow-hidden border-secondary/60 bg-gradient-to-br from-secondary-soft via-surface to-primary-soft text-center"
            >
              <motion.div
                initial={
                  reduceMotion ? false : { scale: 0.7, opacity: 0 }
                }
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 180,
                  damping: 14,
                }}
                className="text-7xl"
                aria-hidden="true"
              >
                🏆
              </motion.div>

              <p className="mt-4 text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
                Победа
              </p>
              <h1 className="mt-2 text-h1">Дракон побеждён!</h1>
              <p className="mt-3 text-lg text-ink-muted">
                Ты победил дракона Острова {islandTitle}!
              </p>

              <div className="mx-auto mt-6 max-w-sm rounded-card border border-secondary/40 bg-surface p-6 shadow-card">
                <StarRating
                  value={3}
                  size="lg"
                  className="justify-center"
                />
                <p className="mt-3 font-display text-2xl font-extrabold text-primary-active">
                  +{victoryData.starsEarned} звезды!
                </p>
                <p className="mt-1 text-sm font-semibold text-ink-muted">
                  Всего звёзд: {victoryData.totalStars}
                </p>
              </div>

              {victoryData.hasNextIsland ? (
                <p className="mt-6 text-lg text-ink-muted">
                  Следующая цель:{" "}
                  <span className="font-extrabold text-ink">
                    Остров{" "}
                    {getIslandTitle(victoryData.nextMultiplier)}
                  </span>
                  !
                </p>
              ) : (
                <p className="mt-6 text-xl font-extrabold text-primary-active">
                  🎉 Ты прошёл все острова! Ты настоящий мастер
                  умножения!
                </p>
              )}

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link
                  href={`/child/${childId}`}
                  className={buttonVariants({ size: "lg" })}
                >
                  Вернуться к карте 🗺️
                </Link>
                {victoryData.hasNextIsland ? (
                  <Link
                    href={`/child/${childId}/island/${victoryData.nextMultiplier}`}
                    className={buttonVariants({
                      variant: "secondary",
                    })}
                  >
                    Начать новый остров
                  </Link>
                ) : null}
              </div>
            </Card>
          ) : (
            <Card padding="lg" className="text-center">
              <BossCharacter
                mood="defeated"
                imageClassName="w-56 h-56"
              />
              <h1 className="mt-4 text-h2">Дракон побеждён!</h1>

              {error ? (
                <>
                  <p
                    role="alert"
                    className="mt-3 text-lg text-error-text"
                  >
                    {error}
                  </p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    <Button onClick={() => void completeBattle()}>
                      Повторить сохранение
                    </Button>
                    <Link
                      href={`/child/${childId}`}
                      className={buttonVariants({
                        variant: "secondary",
                      })}
                    >
                      К карте
                    </Link>
                  </div>
                </>
              ) : (
                <p className="mt-3 text-lg text-ink-muted">
                  Считаем звёзды…
                </p>
              )}
            </Card>
          )}
        </div>
      </main>
    );
  }

  if (error && examples.length === 0) {
    return (
      <main className="page-shell py-8 sm:py-12">
        <div className="mx-auto max-w-2xl">
          <Card padding="lg" className="text-center">
            <h1 className="text-h2">Дракон не появился</h1>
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
              Нет примеров для битвы.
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

  const bossMood: BossMood =
    feedback === "correct" ? "hit" : "idle";
  const answerStatus: AnswerStatus =
    feedback === "correct"
      ? "correct"
      : feedback === "wrong"
        ? "wrong"
        : "idle";
  const bossTitle =
    bossHp > 60
      ? "Дракон Нехочуха"
      : bossHp > 30
        ? "Дракон слабеет!"
        : "Дракон почти побеждён!";

  return (
    <main className="page-shell flex h-[calc(100dvh-74px)] flex-col overflow-hidden py-2 sm:py-3">
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-2 sm:gap-3">
        <div className="flex shrink-0 items-center justify-between gap-2">
          <Link
            href={`/child/${childId}`}
            className="inline-flex min-h-touch items-center gap-1.5 rounded-pill px-2 text-xs font-extrabold text-white drop-shadow-md transition-colors duration-base hover:bg-white/15 hover:text-white sm:min-h-10 sm:gap-2 sm:px-3 sm:text-sm"
          >
            <span aria-hidden="true">←</span>
            Сбежать от дракона
          </Link>
          <span className="inline-flex items-center rounded-pill bg-primary-soft px-3 py-1.5 text-xs font-extrabold text-primary-active sm:px-4 sm:py-2 sm:text-sm">
            Босс · ×{multiplier}
          </span>
        </div>

        <div className="glow-purple shrink-0 rounded-3xl">
          <Card
            padding="none"
            className="relative overflow-hidden border-4 border-yellow-400 bg-gradient-to-br from-purple-700 via-pink-600 to-red-500 text-white shadow-2xl shadow-purple-500/50"
          >
            <div
              aria-hidden="true"
              className="absolute -left-16 top-8 h-48 w-48 rounded-full bg-secondary/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-error/30 blur-3xl"
            />
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 z-10 bg-green-100",
                feedback === "correct"
                  ? "animate-flash motion-reduce:animate-none"
                  : "opacity-0",
              )}
            />

            <div className="relative flex items-center gap-3 p-3 sm:gap-5 sm:p-4">
              <motion.div
                animate={
                  reduceMotion
                    ? undefined
                    : feedback === "wrong"
                      ? { scale: [1, 1.06, 1] }
                      : feedback === "correct"
                        ? { scale: [1, 1.03, 1] }
                        : { scale: 1 }
                }
                transition={{ duration: 0.4 }}
                className="shrink-0 sm:flex sm:h-40 sm:w-40 sm:items-center sm:justify-center"
              >
                <div
                  className={cn(
                    feedback === "correct" &&
                      "animate-shake motion-reduce:animate-none",
                  )}
                >
                  <BossCharacter
                    mood={bossMood}
                    imageClassName={cn(
                      "h-40 w-40 transition-transform motion-reduce:animate-none sm:h-56 sm:w-56",
                      dragonAnim === "hit" && "animate-hit",
                      dragonAnim === "attack" && "animate-attack",
                    )}
                  />
                </div>
              </motion.div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/90 sm:text-xs">
                  Арена дракона
                </p>
                <h1 className="mt-0.5 font-display text-lg leading-tight text-white sm:mt-1 sm:text-xl">
                  {bossTitle}
                </h1>
                <p className="mt-0.5 truncate text-[11px] font-semibold text-white/90 sm:text-sm">
                  Остров {islandTitle} · бой {currentIndex + 1} из{" "}
                  {examples.length}
                </p>

                <div className="mt-1.5 sm:mt-2.5">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-white/90 sm:text-xs">
                    <span>Здоровье дракона</span>
                    <span>{bossHp}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Здоровье дракона"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={bossHp}
                    className="mt-1 h-2.5 overflow-hidden rounded-pill bg-black/30 ring-1 ring-white/20 sm:h-3"
                  >
                    <div
                      className="h-full rounded-pill bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 animate-pulse-slow transition-[width] duration-500 ease-out-soft motion-reduce:animate-none"
                      style={{ width: `${bossHp}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <Card
          padding="none"
          className="flex min-h-0 flex-1 flex-col border-primary/20 bg-surface p-3 sm:p-4"
        >
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-bold text-ink-muted sm:text-sm">
            <span>
              Пример {currentIndex + 1} из {examples.length}
            </span>
            <span>
              Победы: {answered} из {examples.length}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Прогресс битвы"
            aria-valuemin={0}
            aria-valuemax={examples.length}
            aria-valuenow={answered}
            aria-valuetext={`${answered} из ${examples.length}`}
            className="mt-1.5 h-1.5 shrink-0 overflow-hidden rounded-pill bg-primary-soft sm:mt-2 sm:h-2"
          >
            <div
              className="h-full rounded-pill bg-primary transition-[width] duration-500 ease-out-soft"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex min-h-0 flex-1 flex-col justify-center">
            <div className="mt-2 text-center sm:mt-3">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary-active sm:text-xs">
                Атакуй дракона!
              </p>
              <p
                className="mt-1 font-display text-5xl font-extrabold leading-none text-ink sm:mt-1.5"
                aria-label={`${multiplier} умножить на ${currentExample.multiplicand}`}
              >
                {multiplier} × {currentExample.multiplicand} = ?
              </p>
            </div>

            <p
              aria-live="polite"
              className="mt-1.5 line-clamp-2 text-center text-xs font-semibold text-ink-muted sm:mt-2 sm:text-sm"
            >
              <span className="font-extrabold text-primary-active">
                Алёна:
              </span>{" "}
              {alyonaMessage}
            </p>
          </div>

          <div className="mt-3 shrink-0 sm:mt-4">
            <AnswerInput
              value={answer}
              onValueChange={setAnswer}
              onSubmit={handleSubmit}
              onButtonClick={playClick}
              disabled={feedback !== "idle"}
              status={answerStatus}
              buttonLabel="⚔️ Атаковать!"
              idleHint="Введи ответ и нажми «Атаковать»."
              correctHint="✅ Удар попал! Дракон ранен!"
              wrongHint="❌ Дракон уклонился! Попробуй ещё раз."
            />
          </div>
        </Card>

        <p className="hidden shrink-0 text-center text-xs font-semibold text-ink-muted sm:block">
          💡 Если ошибёшься — дракон восстановит силы, но Алёна
          поможет!
        </p>
      </div>
    </main>
  );
}
