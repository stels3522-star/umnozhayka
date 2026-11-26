"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { AlyonaCharacter } from "@/components/characters/AlyonaCharacter";
import { AnswerInput } from "@/components/game/AnswerInput";
import { ExampleCard } from "@/components/game/ExampleCard";
import { ProgressRing } from "@/components/game/ProgressRing";
import { StarRating } from "@/components/game/StarRating";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { getChildById } from "@/lib/children";
import {
  getMnemonic,
  getMnemonicExample,
} from "@/lib/mnemonics";
import { useProgressStore } from "@/lib/store";
import {
  QUESTIONS_PER_LESSON,
  calculateStars,
  checkAnswer,
  generateLesson,
} from "@/lib/utils";
import type { AnswerStatus } from "@/types";

interface LearnSessionProps {
  childId: string;
  multiplier: number;
}

type Phase = "playing" | "finished";

/**
 * Урок на выбранный множитель: 8 примеров, мягкая обратная связь
 * и звёзды за ответы с первой попытки.
 */
export function LearnSession({
  childId,
  multiplier,
}: LearnSessionProps) {
  const reduceMotion = useReducedMotion();
  const child = getChildById(childId);
  const recordAnswer = useProgressStore(
    (state) => state.recordAnswer,
  );

  const [attempt, setAttempt] = useState(0);
  const questions = useMemo(
    () =>
      generateLesson(
        multiplier,
        QUESTIONS_PER_LESSON,
        multiplier * 1000 + attempt,
      ),
    [multiplier, attempt],
  );

  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<AnswerStatus>("idle");
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [wrongThisQuestion, setWrongThisQuestion] = useState(false);
  const [phase, setPhase] = useState<Phase>("playing");

  const total = questions.length;
  const current = questions[index];
  const mnemonic = getMnemonic(multiplier);
  const stars = calculateStars(firstTryCorrect, total);
  const answered = index + (status === "correct" ? 1 : 0);

  useEffect(() => {
    if (status !== "correct") return;

    const timer = window.setTimeout(() => {
      if (index + 1 >= total) {
        setPhase("finished");
        return;
      }

      setIndex((value) => value + 1);
      setAnswer("");
      setStatus("idle");
      setWrongThisQuestion(false);
    }, 900);

    return () => window.clearTimeout(timer);
  }, [status, index, total]);

  function handleSubmit() {
    if (!current || status === "correct") return;

    const isCorrect = checkAnswer(current, answer);
    recordAnswer(childId, multiplier, isCorrect);

    if (isCorrect) {
      setStatus("correct");
      if (!wrongThisQuestion) {
        setFirstTryCorrect((value) => value + 1);
      }
      return;
    }

    setStatus("wrong");
    setWrongThisQuestion(true);
  }

  function handleValueChange(value: string) {
    setAnswer(value);
    if (status === "wrong") {
      setStatus("idle");
    }
  }

  function restart() {
    setAttempt((value) => value + 1);
    setIndex(0);
    setAnswer("");
    setStatus("idle");
    setFirstTryCorrect(0);
    setWrongThisQuestion(false);
    setPhase("playing");
  }

  if (phase === "finished") {
    const finishStars = calculateStars(firstTryCorrect, total);
    const title =
      finishStars === 3
        ? "Остров сияет звёздами!"
        : finishStars === 2
          ? "Отличный результат!"
          : finishStars === 1
            ? "Хорошее начало!"
            : "Попробуем ещё раз?";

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
          <span className="inline-flex items-center rounded-pill bg-primary-soft px-4 py-2 text-sm font-extrabold text-primary-active">
            Урок · ×{multiplier}
          </span>
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="mx-auto mt-8 max-w-2xl"
        >
          <Card padding="lg" className="text-center">
            <AlyonaCharacter
              emotion={finishStars >= 2 ? "celebrating" : "happy"}
              size="sm"
            />

            <p className="mt-2 text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
              Урок пройден
            </p>
            <h1 className="mt-2 text-h1">{title}</h1>

            <StarRating
              value={finishStars}
              size="lg"
              className="mt-4 justify-center"
            />

            <p className="mt-4 text-lg text-ink-muted">
              {child.name}, верно с первой попытки:{" "}
              <span className="font-extrabold text-ink">
                {firstTryCorrect} из {total}
              </span>
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button variant="secondary" size="md" onClick={restart}>
                Ещё раз
              </Button>
              <Link
                href={`/child/${childId}/battle/${multiplier}`}
                className={buttonVariants({
                  variant: "success",
                  size: "md",
                })}
              >
                К битве с боссом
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

  const emotion =
    status === "correct"
      ? "excited"
      : status === "wrong"
        ? "encouraging"
        : "thinking";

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
        <span className="inline-flex items-center rounded-pill bg-primary-soft px-4 py-2 text-sm font-extrabold text-primary-active">
          Урок · ×{multiplier}
        </span>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-ink-muted">
            {child.name} тренирует множитель
          </p>
          <h1 className="mt-1 text-h1">Остров ×{multiplier}</h1>
        </div>
        <ProgressRing
          value={(answered / total) * 100}
          size={88}
          strokeWidth={9}
          centerLabel={`${answered}/${total}`}
          centerSubLabel="примеров"
          ariaLabel={`Пройдено ${answered} из ${total} примеров`}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
        <Card
          padding="md"
          className="order-2 border-primary/20 bg-primary-soft/40 lg:order-1"
        >
          <AlyonaCharacter emotion={emotion} size="sm" />
          <div className="mt-2 text-center">
            <p className="font-heading text-lg font-bold text-ink">
              Лайфхак Алёны
            </p>
            <p className="mt-2 text-sm font-extrabold text-ink">
              {mnemonic?.rule ??
                "Умножение — это сложение одинаковых чисел."}
            </p>
            <p className="mt-2 rounded-control bg-surface/80 px-3 py-2 text-sm font-semibold text-ink">
              {current
                ? getMnemonicExample(
                    multiplier,
                    current.multiplicand,
                  )
                : null}
            </p>
          </div>

          <div className="mt-4 rounded-control bg-surface/80 p-3 text-center">
            <p className="text-caption font-bold text-ink-muted">
              Осталось примеров
            </p>
            <p className="mt-1 font-heading text-2xl font-extrabold text-ink">
              {Math.max(0, total - index - (status === "correct" ? 1 : 0))}
            </p>
          </div>
        </Card>

        <div className="order-1 lg:order-2">
          <ExampleCard
            key={current.id}
            example={current}
            index={index}
            total={total}
            status={status}
          />

          <Card padding="md" className="mt-5">
            <AnswerInput
              value={answer}
              onValueChange={handleValueChange}
              onSubmit={handleSubmit}
              disabled={status === "correct"}
              status={status}
              buttonLabel={
                status === "correct" ? "Верно!" : "Проверить"
              }
            />
          </Card>
        </div>
      </div>
    </main>
  );
}
