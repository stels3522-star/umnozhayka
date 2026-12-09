/** Сколько раз пробуем сгенерировать свободный PIN при совпадении. */
export const PIN_GENERATION_ATTEMPTS = 25;

/** Генерирует случайный 4-значный PIN (1000–9999). */
export function generatePin(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

/** Проверяет, что Prisma-ошибка вызвана нарушением уникальности. */
export function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}
