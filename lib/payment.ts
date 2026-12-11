import { SUBSCRIPTION_PRICE } from "@/lib/subscription";

/**
 * Параметры оплаты подписки.
 *
 * Цена хранится только на сервере: сумму из запроса клиента не
 * используем. Значение дублирует SUBSCRIPTION_PRICE, чтобы в модуле
 * оплаты была одна явная константа.
 */
export const PLAN_PRICE = SUBSCRIPTION_PRICE;
export const PAYMENT_CURRENCY = "RUB";

/** Cookie с id последнего созданного платежа для страницы успеха. */
export const PAYMENT_COOKIE_NAME = "umnozhayka_payment_id";
export const PAYMENT_COOKIE_MAX_AGE = 60 * 60;

/**
 * Адрес сайта для return_url ЮKassa. На production задаётся через
 * SITE_URL в .env.production; запасной вариант — боевой домен.
 */
export function getSiteUrl(): string {
  return (
    process.env.SITE_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "https://umnozhayka.darkzone35.ru"
  ).replace(/\/+$/, "");
}

/** Проверка email для чека и metadata платежа. */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}
