/**
 * Мнемоники и советы от Алёны для каждого острова умножения.
 * Тексты рассчитаны на детей 8–10 лет: короткое правило, объяснение
 * и конкретный пример, который можно проговорить вместе с ребёнком.
 */

export interface Mnemonic {
  multiplier: number;
  title: string;
  rule: string;
  explanation: string;
  mapHint: string;
}

const MNEMONICS: Record<number, Mnemonic> = {
  2: {
    multiplier: 2,
    title: "Волшебное удвоение",
    rule: "Удвоение: сложи число с собой",
    explanation:
      "Умножить на 2 — значит взять число два раза. Сложи его с самим собой — и ответ готов.",
    mapHint: "Удвоение — это сложение числа с самим собой.",
  },
  3: {
    multiplier: 3,
    title: "Три одинаковые группы",
    rule: "Три одинаковые группы",
    explanation:
      "Представь три одинаковые корзинки. В каждой — одно и то же число. Сложи три числа — получится ответ.",
    mapHint: "Три одинаковые группы — сложи число три раза.",
  },
  4: {
    multiplier: 4,
    title: "Двойное удвоение",
    rule: "Двойное удвоение: умножь на 2, потом ещё на 2",
    explanation:
      "Сначала удвой число, а потом удвой результат. Так пример на 4 становится совсем простым.",
    mapHint: "Умножь на 2, потом ещё раз на 2.",
  },
  5: {
    multiplier: 5,
    title: "Ноль или пятёрка",
    rule: "Всегда заканчивается на 0 или 5",
    explanation:
      "Ответ на умножение на 5 всегда оканчивается на 0 или 5. Чётное число даёт 0, нечётное — 5.",
    mapHint: "Ответ всегда оканчивается на 0 или 5.",
  },
  6: {
    multiplier: 6,
    title: "Через тройку",
    rule: "×3, потом удвой результат",
    explanation:
      "Сначала умножь на 3, а потом удвой то, что получилось. Например, 6 × 4: 3 × 4 = 12, 12 + 12 = 24.",
    mapHint: "Умножь на 3, потом удвой результат.",
  },
  7: {
    multiplier: 7,
    title: "Рифмы для семёрки",
    rule: "Самый сложный — запоминай через стишки",
    explanation:
      "Семёрка любит рифмы. Проговаривай стишок вслух — так пример запомнится быстрее и веселее.",
    mapHint: "Запоминай семёрку через весёлые стишки.",
  },
  8: {
    multiplier: 8,
    title: "Через четвёрку",
    rule: "×4, потом удвой",
    explanation:
      "Умножь на 4, а потом удвой результат. Например, 8 × 3: 4 × 3 = 12, 12 + 12 = 24.",
    mapHint: "Умножь на 4, потом удвой результат.",
  },
  9: {
    multiplier: 9,
    title: "Фокус с девяткой",
    rule: "Фокус с пальцами: сумма цифр всегда = 9",
    explanation:
      "Сумма цифр ответа всегда равна 9. Например, 9 × 6 = 54, а 5 + 4 = 9. Ещё можно показать фокус на пальцах.",
    mapHint: "Сумма цифр ответа всегда равна 9.",
  },
};

const SEVEN_RHYMES: Record<number, string> = {
  1: "Семью один — просто семь, запомни совсем.",
  2: "Семью два — четырнадцать, это знают все ребятки.",
  3: "Семью три — двадцать один, важный, как господин.",
  4: "Семью четыре — двадцать восемь, мы тебя об этом спросим.",
  5: "Семью пять — тридцать пять, будем звёзды собирать.",
  6: "Семью шесть — сорок два, повторяй эти слова.",
  7: "Семью семь — сорок девять, это каждый должен знать.",
  8: "Семью восемь — пятьдесят шесть, ворону с дерева не слезть.",
  9: "Семью девять — шестьдесят три, поскорее повтори.",
  10: "Семью десять — семьдесят, запомни и не спорь.",
};

/**
 * Приводит множитель к числу: маршрут может отдать его строкой,
 * а таблица мнемоник индексируется числами.
 */
function toMultiplier(value: number | string): number | null {
  const numeric = Number(value);

  return Number.isInteger(numeric) ? numeric : null;
}

export function getMnemonic(
  multiplier: number | string,
): Mnemonic | null {
  const key = toMultiplier(multiplier);

  return key === null ? null : MNEMONICS[key] ?? null;
}

/** Конкретный пример к мнемонике для текущего множителя. */
export function getMnemonicExample(
  multiplier: number | string,
  multiplicand: number | string,
): string {
  const factor = Number(multiplier);
  const value = Number(multiplicand);

  if (!Number.isFinite(factor) || !Number.isFinite(value)) {
    return "";
  }

  const result = factor * value;

  switch (factor) {
    case 2:
      return `Сложи число с собой: ${value} + ${value} = ${result}.`;
    case 3:
      return `Три одинаковые группы: ${value} + ${value} + ${value} = ${result}.`;
    case 4: {
      const doubled = value * 2;

      return `Сначала удвой: ${value} + ${value} = ${doubled}. Потом ещё раз: ${doubled} + ${doubled} = ${result}.`;
    }
    case 5:
      return `${result} оканчивается на ${result % 10}: ${
        value % 2 === 0
          ? "чётное число даёт 0"
          : "нечётное число даёт 5"
      }.`;
    case 6: {
      const tripled = value * 3;

      return `Сначала ×3: ${value} × 3 = ${tripled}. Потом удвой: ${tripled} + ${tripled} = ${result}.`;
    }
    case 7:
      return (
        SEVEN_RHYMES[value] ??
        `${value} × 7 = ${result}. Придумай к ответу весёлую рифму!`
      );
    case 8: {
      const quadrupled = value * 4;

      return `Сначала ×4: ${value} × 4 = ${quadrupled}. Потом удвой: ${quadrupled} + ${quadrupled} = ${result}.`;
    }
    case 9: {
      const digits = String(result)
        .split("")
        .map((digit) => Number(digit));

      return `${result}: ${digits.join(" + ")} = 9. Сумма цифр всегда девятка!`;
    }
    default:
      return `${factor} × ${value} = ${result}.`;
  }
}

/** Готовая подсказка: правило плюс пример для текущего случая. */
export function getMnemonicHint(
  multiplier: number | string,
  multiplicand: number | string,
): string {
  const mnemonic = getMnemonic(multiplier);
  const example = getMnemonicExample(multiplier, multiplicand);

  return mnemonic ? `${mnemonic.rule}. ${example}` : example;
}
