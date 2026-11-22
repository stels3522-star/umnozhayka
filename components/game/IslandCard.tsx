import Link from "next/link";

import { ProgressRing } from "@/components/game/ProgressRing";
import { StarRating } from "@/components/game/StarRating";
import { buttonVariants } from "@/components/ui/button-styles";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { accentStyles } from "@/lib/utils/accent";
import type { Accent, MultiplierProgress } from "@/types";

interface IslandCardProps {
  childId: string;
  progress: MultiplierProgress;
}

const ISLAND_ACCENTS: readonly Accent[] = [
  "primary",
  "secondary",
  "success",
];

const RING_COLORS = {
  primary: "primary",
  secondary: "secondary",
  success: "success",
} as const;

export function IslandCard({ childId, progress }: IslandCardProps) {
  const accent =
    ISLAND_ACCENTS[(progress.multiplier - 1) % ISLAND_ACCENTS.length];
  const palette = accentStyles[accent];
  const ringColor = RING_COLORS[accent as keyof typeof RING_COLORS] ?? "primary";
  const starsPercent = (progress.stars / 3) * 100;

  return (
    <Card
      padding="none"
      className="group h-full overflow-hidden transition-[transform,box-shadow] duration-base ease-out-soft hover:-translate-y-1 hover:shadow-lifted"
    >
      <div
        className={cn(
          "relative overflow-hidden border-b p-5",
          palette.soft,
          palette.softBorder,
        )}
      >
        <div
          aria-hidden="true"
          className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-surface/50 blur-xl"
        />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-ink-muted">
              Остров
            </p>
            <p className="font-heading text-h2 font-bold leading-none text-ink">
              ×{progress.multiplier}
            </p>
            <p className="mt-2 text-sm font-semibold text-ink-muted">
              Множитель {progress.multiplier}
            </p>
          </div>

          <ProgressRing
            value={starsPercent}
            size={72}
            strokeWidth={7}
            color={ringColor}
            centerLabel={`${progress.stars}/3`}
            ariaLabel={`Остров ${progress.multiplier}: ${progress.stars} из 3 звёзд`}
          />
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-small font-extrabold text-ink">
            {progress.mastered
              ? "Остров освоен!"
              : progress.stars > 0
                ? "Продолжай тренировку"
                : "Первое приключение"}
          </p>
          <StarRating value={progress.stars} size="sm" />
        </div>

        <p className="mt-1 text-sm text-ink-muted">
          {progress.total > 0
            ? `Решено ${progress.correct} из ${progress.total}`
            : "Тебя ждут 8 примеров"}
        </p>

        <div className="mt-4 flex gap-2">
          <Link
            href={`/child/${childId}/learn/${progress.multiplier}`}
            className={buttonVariants({
              size: "sm",
              className: "flex-1",
            })}
          >
            Учить
          </Link>
          <Link
            href={`/child/${childId}/battle/${progress.multiplier}`}
            className={buttonVariants({
              variant: "secondary",
              size: "sm",
              className: "flex-1",
            })}
          >
            Битва
          </Link>
        </div>
      </div>
    </Card>
  );
}
