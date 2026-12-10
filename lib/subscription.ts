/** Параметры единственной подписки «Умножай-ки». */
export const SUBSCRIPTION_PRICE = 990;
export const SUBSCRIPTION_DAYS = 365;
export const TRIAL_DAYS = 3;

/**
 * Резервный родитель для страницы настроек и заглушки активации
 * подписки, если id не передан явно.
 */
export const DEMO_PARENT_EMAIL = "test@demo.ru";

/** Подписка, привязанная к профилю ребёнка. */
export interface SubscriptionInfo {
  parentId: string;
  status: string | null;
  expiresAt: string | null;
}

export interface SubscriptionState {
  status?: string | null;
  expiresAt?: string | Date | null;
}

/**
 * Подписка действует, если статус trial/active и срок ещё не истёк.
 * Отсутствие даты окончания считается истёкшей подпиской.
 */
export function isSubscriptionActive(
  state: SubscriptionState | null | undefined,
): boolean {
  if (!state) return false;
  if (state.status !== "trial" && state.status !== "active") return false;
  if (!state.expiresAt) return false;

  const expiresAt =
    state.expiresAt instanceof Date
      ? state.expiresAt
      : new Date(state.expiresAt);

  return (
    Number.isFinite(expiresAt.getTime()) && expiresAt.getTime() > Date.now()
  );
}

/** Бесплатные острова ×2 и ×3 доступны даже без подписки. */
export function isFreeIsland(multiplier: number): boolean {
  return multiplier === 2 || multiplier === 3;
}

/**
 * Открыт ли остров при данной подписке.
 *
 * ×2 и ×3 открыты всегда, а ×4–×9 требуют действующей
 * trial/active подписки. `null` — подписки нет: платные острова
 * закрыты (демо-профили исключением не являются).
 */
export function isIslandUnlocked(
  multiplier: number,
  subscription: SubscriptionInfo | null,
): boolean {
  if (isFreeIsland(multiplier)) return true;

  return isSubscriptionActive(subscription);
}
