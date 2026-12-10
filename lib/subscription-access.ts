import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import {
  isFreeIsland,
  isIslandUnlocked,
} from "@/lib/subscription";
import { isUuid } from "@/lib/utils";

/**
 * Серверная проверка доступа к острову.
 *
 * Бесплатные острова ×2–×3 открыты всегда. Для остальных островов
 * нужна действующая trial/active подписка: без неё (в том числе для
 * демо-профиля без записи в БД) — редирект на оформление подписки.
 */
export async function requireIslandAccess(
  childId: string,
  multiplier: number,
): Promise<void> {
  if (isFreeIsland(multiplier)) return;

  // Демо-профиль не существует в БД и не может иметь подписку.
  if (!isUuid(childId)) {
    redirect("/parent/settings#plans");
  }

  const child = await prisma.child.findUnique({
    where: { id: childId },
    select: {
      parent: {
        select: {
          id: true,
          subscriptionStatus: true,
          subscriptionExpiresAt: true,
        },
      },
    },
  });

  if (!child) {
    notFound();
  }

  const subscription = {
    parentId: child.parent.id,
    status: child.parent.subscriptionStatus,
    expiresAt:
      child.parent.subscriptionExpiresAt?.toISOString() ?? null,
  };

  if (!isIslandUnlocked(multiplier, subscription)) {
    redirect(`/parent/settings?parentId=${child.parent.id}#plans`);
  }
}
