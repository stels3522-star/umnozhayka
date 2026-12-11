/**
 * Полный доступ владельца проекта и сервисный код для тестовых
 * аккаунтов. Модуль используется только на сервере, чтобы код не
 * попадал в клиентский бандл.
 */
export const OWNER_EMAIL = "project1975@list.ru";
export const ADMIN_PROMO_CODE = "ADMIN2026TEST";

export interface AdminAccessRecord {
  email?: string | null;
  promoCodeUsed?: string | null;
}

/**
 * Полный доступ по email владельца или по использованному
 * сервисному коду. Обычная подписка проверяется отдельно.
 */
export function hasAdminAccess(
  record: AdminAccessRecord | null | undefined,
): boolean {
  if (!record) return false;

  const email = record.email?.trim().toLowerCase();
  if (email === OWNER_EMAIL) return true;

  return record.promoCodeUsed?.trim() === ADMIN_PROMO_CODE;
}
