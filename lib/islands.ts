/**
 * Острова детской карты. В путешествие входят только множители от ×2
 * до ×9: ×1 и ×10 остаются в демо-режиме и в карту не попадают.
 */
export const ISLAND_MULTIPLIERS = [2, 3, 4, 5, 6, 7, 8, 9] as const;

export type IslandMultiplier = (typeof ISLAND_MULTIPLIERS)[number];

const ISLAND_NAMES: Record<number, string> = {
  2: "двоек",
  3: "троек",
  4: "четвёрок",
  5: "пятёрок",
  6: "шестёрок",
  7: "семёрок",
  8: "восьмёрок",
  9: "девяток",
};

/** Название острова в родительном падеже: «двоек», «троек» и т. д. */
export function getIslandName(multiplier: number): string {
  return ISLAND_NAMES[multiplier] ?? "";
}

/** Название острова с заглавной буквы: «Двоек», «Троек» и т. д. */
export function getIslandTitle(multiplier: number): string {
  const name = getIslandName(multiplier);
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : "";
}

export function isIslandMultiplier(
  value: number,
): value is IslandMultiplier {
  return (ISLAND_MULTIPLIERS as readonly number[]).includes(value);
}
