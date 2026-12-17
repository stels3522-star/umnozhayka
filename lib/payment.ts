import {
  DEFAULT_SUBSCRIPTION_PLAN,
  getSubscriptionPrice,
  isSubscriptionPlan,
  MONTHLY_SUBSCRIPTION_PRICE,
  YEARLY_SUBSCRIPTION_PRICE,
  type SubscriptionPlan,
} from "@/lib/subscription";

/**
 * Суммы для запроса создания платежа приходят в копейках.
 * В ЮKassa сумма передаётся в рублях с копейками.
 */
export const MONTHLY_PAYMENT_AMOUNT = MONTHLY_SUBSCRIPTION_PRICE * 100;
export const YEARLY_PAYMENT_AMOUNT = YEARLY_SUBSCRIPTION_PRICE * 100;

/** Совместимость с прежним кодом: цена годового тарифа в рублях. */
export const PLAN_PRICE = YEARLY_SUBSCRIPTION_PRICE;
export const PAYMENT_CURRENCY = "RUB";

/** Cookie с id последнего созданного платежа для страницы успеха. */
export const PAYMENT_COOKIE_NAME = "umnozhayka_payment_id";
export const PAYMENT_COOKIE_MAX_AGE = 60 * 60;

/**
 * Разбирает amount из запроса клиента: 14900 → месяц, 99000 или
 * отсутствие параметра → год. Неизвестную сумму не принимаем.
 */
export function resolveRequestedPlan(
  amount: unknown,
): SubscriptionPlan | null {
  if (amount === undefined || amount === null || amount === "") {
    return DEFAULT_SUBSCRIPTION_PLAN;
  }

  const numericAmount =
    typeof amount === "number" ? amount : Number(amount);

  if (!Number.isFinite(numericAmount)) {
    return null;
  }

  if (numericAmount === MONTHLY_PAYMENT_AMOUNT) {
    return "monthly";
  }

  if (numericAmount === YEARLY_PAYMENT_AMOUNT) {
    return "yearly";
  }

  return null;
}

/** Определяет тариф по сумме в рублях из подтверждённого платежа. */
export function getPlanByPrice(price: unknown): SubscriptionPlan | null {
  const numericPrice = typeof price === "number" ? price : Number(price);

  if (!Number.isFinite(numericPrice)) {
    return null;
  }

  if (numericPrice === MONTHLY_SUBSCRIPTION_PRICE) {
    return "monthly";
  }

  if (numericPrice === YEARLY_SUBSCRIPTION_PRICE) {
    return "yearly";
  }

  return null;
}

/**
 * Сверяет metadata.subscription_type с фактической суммой платежа.
 *
 * Старые платежи без metadata считаем годовыми — но только если
 * сумма действительно годовая. Это не позволяет оплатить месяц и
 * получить год.
 */
export function resolvePaidPlan({
  metadataPlan,
  amountValue,
}: {
  metadataPlan: unknown;
  amountValue: unknown;
}): SubscriptionPlan | null {
  const amountPlan = getPlanByPrice(amountValue);

  if (!amountPlan) {
    return null;
  }

  if (
    metadataPlan === undefined ||
    metadataPlan === null ||
    metadataPlan === ""
  ) {
    return amountPlan === "yearly" ? "yearly" : null;
  }

  if (!isSubscriptionPlan(metadataPlan)) {
    return null;
  }

  return metadataPlan === amountPlan ? metadataPlan : null;
}

/** Описание платежа в ЮKassa и в чеке. */
export function getPaymentDescription(plan: SubscriptionPlan): string {
  return plan === "monthly"
    ? "Месячная подписка Умножай-ка (30 дней)"
    : "Годовая подписка Умножай-ка (12 месяцев)";
}

/** Сумма тарифа в рублях для ЮKassa. */
export function getPaymentPrice(plan: SubscriptionPlan): number {
  return getSubscriptionPrice(plan);
}

/**
 * Адрес сайта для return_url ЮKassa. На production задаётся через
 * SITE_URL в .env.production; запасной вариант — боевой домен.
 */
export function getSiteUrl(): string {
  return (
    process.env.SITE_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "https://umnozhayka.ru"
  ).replace(/\/+$/, "");
}

/** Проверка email для чека и metadata платежа. */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}
