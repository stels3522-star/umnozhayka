/* ------------------------------------------------------------------ */
/*  Общие типы приложения «Умножай-ка»                                 */
/* ------------------------------------------------------------------ */

/** Эмоции Алёны — используются в SVG-персонаже. */
export type Emotion =
  | "happy"
  | "thinking"
  | "excited"
  | "sad"
  | "encouraging"
  | "celebrating";

/** Акцентный цвет профиля ребёнка. */
export type Accent = "primary" | "secondary" | "success" | "error";

/** Состояние ответа в уроке или битве. */
export type AnswerStatus = "idle" | "correct" | "wrong";

/* ------------------------------------------------------------------ */
/*  Профили и прогресс                                                 */
/* ------------------------------------------------------------------ */

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  grade: string;
  accent: Accent;
  tagline: string;
}

export interface MultiplierProgress {
  multiplier: number;
  correct: number;
  total: number;
  /** 0–3 звезды за освоение множителя. */
  stars: number;
  mastered: boolean;
  bestBattleScore?: number;
  lastPracticedAt?: string;
}

export interface ChildProgress {
  childId: string;
  multipliers: Record<number, MultiplierProgress>;
  totalStars: number;
  lastActiveAt?: string;
}

export interface ChildStats {
  totalStars: number;
  mastered: number;
  accuracy: number;
  answered: number;
}

/* ------------------------------------------------------------------ */
/*  Игра                                                               */
/* ------------------------------------------------------------------ */

export interface Example {
  id: string;
  multiplier: number;
  multiplicand: number;
  answer: number;
  prompt: string;
}

export interface BattleResult {
  childId: string;
  multiplier: number;
  score: number;
  total: number;
  stars: number;
  victory: boolean;
  finishedAt: string;
}

/* ------------------------------------------------------------------ */
/*  Родительский раздел                                                */
/* ------------------------------------------------------------------ */

export type SubscriptionPlan = "free" | "family" | "premium";

export interface SubscriptionPlanInfo {
  id: SubscriptionPlan;
  name: string;
  price: string;
  period: string;
  description: string;
  features: readonly string[];
  recommended?: boolean;
}

export interface ParentSettings {
  dailyGoalMinutes: number;
  soundEnabled: boolean;
  emailReports: boolean;
  plan: SubscriptionPlan;
}
