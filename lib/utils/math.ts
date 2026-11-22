import type { Example } from "@/types";

/* ------------------------------------------------------------------ */
/*  Константы игры                                                     */
/* ------------------------------------------------------------------ */

export const MULTIPLIERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const MAX_FACTOR = 10;
export const QUESTIONS_PER_LESSON = 8;
export const QUESTIONS_PER_BATTLE = 10;
export const BOSS_HP = 8;
export const MAX_LIVES = 3;

export type Multiplier = (typeof MULTIPLIERS)[number];

export function isValidMultiplier(value: number): value is Multiplier {
  return Number.isInteger(value) && value >= 1 && value <= 10;
}

/* ------------------------------------------------------------------ */
/*  Детерминированный генератор                                        */
/* ------------------------------------------------------------------ */

/**
 * Seeded PRNG. Нужен, чтобы сервер и клиент сгенерировали одинаковый
 * набор примеров при первом рендере — без hydration mismatch.
 */
function mulberry32(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value =
      (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  const random = mulberry32(seed);

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [
      result[swapIndex],
      result[index],
    ];
  }

  return result;
}

/* ------------------------------------------------------------------ */
/*  Генерация примеров                                                 */
/* ------------------------------------------------------------------ */

export function createExample(
  multiplier: number,
  multiplicand: number,
  suffix = "0",
): Example {
  return {
    id: `${multiplier}x${multiplicand}-${suffix}`,
    multiplier,
    multiplicand,
    answer: multiplier * multiplicand,
    prompt: `${multiplier} × ${multiplicand}`,
  };
}

/**
 * Урок: count уникальных примеров на выбранный множитель.
 * Один и тот же seed всегда даёт одинаковый порядок.
 */
export function generateLesson(
  multiplier: number,
  count = QUESTIONS_PER_LESSON,
  seed = multiplier * 1000 + count,
): Example[] {
  const safeCount = Math.max(1, Math.min(count, MAX_FACTOR));
  const factors = shuffle(
    Array.from({ length: MAX_FACTOR }, (_, index) => index + 1),
    seed,
  ).slice(0, safeCount);

  return factors.map((factor, index) =>
    createExample(multiplier, factor, `lesson-${index}`),
  );
}

/** Битва: 10 примеров, порядок тоже детерминирован. */
export function generateBattle(
  multiplier: number,
  count = QUESTIONS_PER_BATTLE,
  seed = multiplier * 2000 + count,
): Example[] {
  const safeCount = Math.max(1, Math.min(count, MAX_FACTOR));
  const factors = shuffle(
    Array.from({ length: MAX_FACTOR }, (_, index) => index + 1),
    seed,
  ).slice(0, safeCount);

  return factors.map((factor, index) =>
    createExample(multiplier, factor, `battle-${index}`),
  );
}

/* ------------------------------------------------------------------ */
/*  Проверка и награды                                                 */
/* ------------------------------------------------------------------ */

export function checkAnswer(
  example: Example,
  answer: number | string,
): boolean {
  const numericAnswer =
    typeof answer === "string" ? Number(answer.trim()) : answer;

  return Number.isFinite(numericAnswer) && numericAnswer === example.answer;
}

/** Звёзды за урок: 90%+ — 3, 70%+ — 2, 50%+ — 1. */
export function calculateStars(correct: number, total: number): number {
  if (total <= 0) return 0;

  const ratio = correct / total;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.7) return 2;
  if (ratio >= 0.5) return 1;
  return 0;
}

/** Звёзды за победу в битве зависят от оставшихся жизней. */
export function calculateBattleStars(livesLeft: number): number {
  if (livesLeft <= 0) return 0;
  return Math.max(1, Math.min(3, livesLeft));
}
