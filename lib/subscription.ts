/** Тарифы подписки «Умножай-ки». */
export type SubscriptionPlan = "monthly" | "yearly";

export const MONTHLY_SUBSCRIPTION_PRICE = 149;
export const YEARLY_SUBSCRIPTION_PRICE = 990;
export const MONTHLY_SUBSCRIPTION_DAYS = 30;
export const YEARLY_SUBSCRIPTION_DAYS = 365;

export const DEFAULT_SUBSCRIPTION_PLAN: SubscriptionPlan = "yearly";

/** Совместимость с прежним кодом: годовой тариф — основной. */
export const SUBSCRIPTION_PRICE = YEARLY_SUBSCRIPTION_PRICE;
export const SUBSCRIPTION_DAYS = YEARLY_SUBSCRIPTION_DAYS;

export function isSubscriptionPlan(
  value: unknown,
): value is SubscriptionPlan {
  return value === "monthly" || value === "yearly";
}

/** Неизвестное значение считаем годовым тарифом для старых записей. */
export function normalizeSubscriptionPlan(
  value: unknown,
): SubscriptionPlan {
  return value === "monthly" ? "monthly" : "yearly";
}

export function getSubscriptionDays(plan: SubscriptionPlan): number {
  return plan === "monthly"
    ? MONTHLY_SUBSCRIPTION_DAYS
    : YEARLY_SUBSCRIPTION_DAYS;
}

export function getSubscriptionPrice(plan: SubscriptionPlan): number {
  return plan === "monthly"
    ? MONTHLY_SUBSCRIPTION_PRICE
    : YEARLY_SUBSCRIPTION_PRICE;
}

export function getSubscriptionPlanLabel(plan: SubscriptionPlan): string {
  return plan === "monthly" ? "Месяц" : "Год";
}

export function getSubscriptionPlanName(plan: SubscriptionPlan): string {
  return plan === "monthly" ? "Месячная подписка" : "Годовая подписка";
}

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
  /** Тип оплаченного тарифа; старые записи считаются годовыми. */
  plan?: SubscriptionPlan;
  /** Серверный флаг: полный доступ владельца или по промокоду. */
  fullAccess?: boolean;
}

export interface SubscriptionState {
  status?: string | null;
  expiresAt?: string | Date | null;
  /** Серверный флаг: полный доступ владельца или по промокоду. */
  fullAccess?: boolean;
}

/**
 * Платная подписка действует, если статус active и срок ещё не истёк.
 * Любой другой статус не даёт доступа к платным островам.
 * Отсутствие даты окончания считается неактивной подпиской.
 */
export function isSubscriptionActive(
  state: SubscriptionState | null | undefined,
): boolean {
  if (!state) return false;
  if (state.status !== "active") return false;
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
 * Полный доступ: действующая платная подписка либо серверный флаг
 * для владельца проекта и аккаунтов с сервисным кодом.
 */
export function hasFullAccess(
  state: SubscriptionState | null | undefined,
): boolean {
  if (!state) return false;
  if (state.fullAccess === true) return true;

  return isSubscriptionActive(state);
}

/**
 * Открыт ли остров при данной подписке.
 *
 * ×2 и ×3 открыты всегда, а ×4–×9 требуют действующей платной
 * подписки или полного доступа владельца/промокода. `null` —
 * доступа нет: платные острова закрыты.
 */
export function isIslandUnlocked(
  multiplier: number,
  subscription: SubscriptionInfo | null,
): boolean {
  if (isFreeIsland(multiplier)) return true;

  return hasFullAccess(subscription);
}
