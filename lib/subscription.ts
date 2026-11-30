/** Параметры единственной подписки «Умножай-ки». */
export const SUBSCRIPTION_PRICE = 990;
export const SUBSCRIPTION_DAYS = 365;
export const TRIAL_DAYS = 7;

/**
 * Временный демо-родитель, пока в приложении не подключён вход.
 * Используется страницей настроек и заглушкой активации подписки.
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
