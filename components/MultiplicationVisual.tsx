"use client";

import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface MultiplicationVisualProps {
  multiplier: number;
  multiplicand: number;
  result: number;
}

function pluralize(
  count: number,
  one: string,
  few: string,
  many: string,
): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return few;
  }

  return many;
}

/**
 * Наглядная модель умножения: multiplier рядов по multiplicand яблок.
 * Сетка ограничена по ширине, чтобы примеры 2×1 и 9×10 выглядели
 * одинаково аккуратно.
 */
export function MultiplicationVisual({
  multiplier,
  multiplicand,
  result,
}: MultiplicationVisualProps) {
  const items = Array.from({ length: result }, (_, index) => index);
  const rowsWord = pluralize(multiplier, "ряд", "ряда", "рядов");
  const applesAfterPo = pluralize(
    multiplicand,
    "яблоку",
    "яблока",
    "яблок",
  );
  const totalApplesWord = pluralize(
    result,
    "яблоко",
    "яблока",
    "яблок",
  );
  const gridMaxWidth = Math.min(
    640,
    multiplicand * 72 + Math.max(0, multiplicand - 1) * 8,
  );

  return (
    <Card padding="none" className="overflow-hidden border-primary/20">
      <div className="border-b border-primary/10 bg-primary-soft/50 px-5 py-6 text-center sm:px-8">
        <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
          Смотри и считай
        </p>
        <p
          className="mt-2 font-display text-h1 font-extrabold text-ink"
          aria-label={`${multiplier} умножить на ${multiplicand} равно ${result}`}
        >
          {multiplier} × {multiplicand} = {result}
        </p>
        <p className="mt-2 text-sm font-semibold text-ink-muted">
          {multiplier} {rowsWord} по {multiplicand} {applesAfterPo}
        </p>
      </div>

      <div className="p-4 sm:p-6">
        <div
          role="img"
          aria-label={`${multiplier} ${rowsWord} по ${multiplicand} ${applesAfterPo}, всего ${result} ${totalApplesWord}`}
          className="mx-auto grid w-full gap-x-2 gap-y-3"
          style={{
            gridTemplateColumns: `repeat(${multiplicand}, minmax(0, 1fr))`,
            maxWidth: `${gridMaxWidth}px`,
          }}
        >
          {items.map((index) => {
            const row = Math.floor(index / multiplicand);

            return (
              <span
                key={index}
                aria-hidden="true"
                className={cn(
                  "grid aspect-square place-items-center rounded-lg text-base sm:text-2xl",
                  row % 2 === 0 ? "bg-error-soft" : "bg-primary-soft",
                )}
              >
                🍎
              </span>
            );
          })}
        </div>

        <p className="mt-5 text-center text-sm font-semibold text-ink-muted">
          Всего: {result} {totalApplesWord}
        </p>
      </div>
    </Card>
  );
}
