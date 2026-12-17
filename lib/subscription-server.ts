import { hasAdminAccess } from "@/lib/admin-access";
import { prisma } from "@/lib/prisma";
import {
  DEMO_PARENT_EMAIL,
  normalizeSubscriptionPlan,
  type SubscriptionInfo,
} from "@/lib/subscription";
import { isUuid } from "@/lib/utils";

export interface ParentSubscriptionRecord {
  id: string;
  email: string;
  subscriptionStatus: string;
  subscriptionExpiresAt: Date | null;
  subscriptionPlan?: string | null;
  promoCodeUsed: string | null;
}

const PARENT_SELECT = {
  id: true,
  email: true,
  subscriptionStatus: true,
  subscriptionExpiresAt: true,
  subscriptionPlan: true,
  promoCodeUsed: true,
} as const;

/** Собирает данные подписки и полного доступа для клиента. */
export function toSubscriptionInfo(
  parent: ParentSubscriptionRecord,
): SubscriptionInfo {
  return {
    parentId: parent.id,
    status: parent.subscriptionStatus,
    expiresAt: parent.subscriptionExpiresAt?.toISOString() ?? null,
    plan: normalizeSubscriptionPlan(parent.subscriptionPlan),
    fullAccess: hasAdminAccess(parent),
  };
}

/**
 * Ищет родителя для страницы настроек и активации подписки.
 *
 * Если parentId не передан, сохраняется резервный выбор: демо-родитель
 * test@demo.ru (если он есть) или самый первый родитель в базе.
 * Страницы с авторизацией должны передавать id из cookie.
 */
export async function findSubscriptionParent(
  parentId?: string | null,
): Promise<ParentSubscriptionRecord | null> {
  // Если id передан явно, используем только его: чужого родителя
  // по ошибке не активируем.
  if (parentId && isUuid(parentId)) {
    return prisma.parent.findUnique({
      where: { id: parentId },
      select: PARENT_SELECT,
    });
  }

  const demoParent = await prisma.parent.findUnique({
    where: { email: DEMO_PARENT_EMAIL },
    select: PARENT_SELECT,
  });

  if (demoParent) {
    return demoParent;
  }

  return prisma.parent.findFirst({
    orderBy: { createdAt: "asc" },
    select: PARENT_SELECT,
  });
}
