import type {
  ChildProgress,
  ChildStats,
  MultiplierProgress,
} from "@/types";

import { MULTIPLIERS } from "./math";

export function createEmptyMultiplierProgress(
  multiplier: number,
): MultiplierProgress {
  return {
    multiplier,
    correct: 0,
    total: 0,
    stars: 0,
    mastered: false,
  };
}

export function createEmptyChildProgress(childId: string): ChildProgress {
  return {
    childId,
    multipliers: Object.fromEntries(
      MULTIPLIERS.map((multiplier) => [
        multiplier,
        createEmptyMultiplierProgress(multiplier),
      ]),
    ),
    totalStars: 0,
  };
}

export function getChildStats(
  progress: ChildProgress | undefined,
): ChildStats {
  const multipliers = Object.values(progress?.multipliers ?? {});
  const totalStars = multipliers.reduce(
    (sum, multiplier) => sum + multiplier.stars,
    0,
  );
  const mastered = multipliers.filter(
    (multiplier) => multiplier.mastered,
  ).length;
  const correct = multipliers.reduce(
    (sum, multiplier) => sum + multiplier.correct,
    0,
  );
  const total = multipliers.reduce(
    (sum, multiplier) => sum + multiplier.total,
    0,
  );

  return {
    totalStars,
    mastered,
    answered: total,
    accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
  };
}

export function getOverallStats(
  children: Record<string, ChildProgress>,
): ChildStats {
  const items = Object.values(children);
  const totalStars = items.reduce(
    (sum, child) => sum + getChildStats(child).totalStars,
    0,
  );
  const mastered = items.reduce(
    (sum, child) => sum + getChildStats(child).mastered,
    0,
  );
  const answered = items.reduce(
    (sum, child) => sum + getChildStats(child).answered,
    0,
  );
  const correct = items.reduce((sum, child) => {
    return (
      sum +
      Object.values(child.multipliers).reduce(
        (childSum, multiplier) => childSum + multiplier.correct,
        0,
      )
    );
  }, 0);

  return {
    totalStars,
    mastered,
    answered,
    accuracy: answered > 0 ? Math.round((correct / answered) * 100) : 0,
  };
}

export function formatLastActive(isoDate?: string): string {
  if (!isoDate) return "Занятий пока не было";

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
  }).format(new Date(isoDate));
}
