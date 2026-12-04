import { prisma } from "@/lib/prisma";
import { DEMO_PARENT_EMAIL } from "@/lib/subscription";
import { isUuid } from "@/lib/utils";

export interface ParentSubscriptionRecord {
  id: string;
  subscriptionStatus: string;
  subscriptionExpiresAt: Date | null;
}

const PARENT_SELECT = {
  id: true,
  subscriptionStatus: true,
  subscriptionExpiresAt: true,
} as const;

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
