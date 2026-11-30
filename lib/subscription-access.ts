import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import {
  FREE_ISLAND_MULTIPLIER,
  isIslandUnlocked,
} from "@/lib/subscription";
import { isUuid } from "@/lib/utils";

/**
 * Серверная проверка доступа к острову.
 *
 * Демо-профили (не UUID) и бесплатный остров ×2 открыты всегда.
 * Для реального ребёнка без действующей trial/active подписки
 * остальные острова перенаправляют на оформление подписки.
 */
export async function requireIslandAccess(
  childId: string,
  multiplier: number,
): Promise<void> {
  if (multiplier === FREE_ISLAND_MULTIPLIER) return;
  if (!isUuid(childId)) return;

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
