import { NextResponse } from "next/server";

import { hasAdminAccess } from "@/lib/admin-access";
import { getChildIdFromCookies } from "@/lib/child-auth";
import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { hasFullAccess } from "@/lib/subscription";
import { isUuid } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PARENT_SELECT = {
  email: true,
  subscriptionStatus: true,
  subscriptionExpiresAt: true,
  promoCodeUsed: true,
} as const;

/**
 * Возвращает, есть ли у текущего пользователя полный доступ.
 *
 * Используется клиентским баннером установки PWA: подписчикам и
 * владельцу баннер не показываем. Учитываем и родительскую сессию
 * (cookie parentId), и вход ребёнка по PIN (cookie childId).
 */
export async function GET() {
  try {
    const [parentId, childId] = await Promise.all([
      getParentIdFromCookies(),
      getChildIdFromCookies(),
    ]);

    const records = [];

    if (parentId && isUuid(parentId)) {
      const parent = await prisma.parent.findUnique({
        where: { id: parentId },
        select: PARENT_SELECT,
      });

      if (parent) records.push(parent);
    }

    if (childId && isUuid(childId)) {
      const child = await prisma.child.findUnique({
        where: { id: childId },
        select: { parent: { select: PARENT_SELECT } },
      });

      if (child?.parent) records.push(child.parent);
    }

    const active = records.some((record) =>
      hasFullAccess({
        status: record.subscriptionStatus,
        expiresAt: record.subscriptionExpiresAt,
        fullAccess: hasAdminAccess(record),
      }),
    );

    return NextResponse.json(
      { active },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[subscription] Не удалось проверить статус", error);

    return NextResponse.json(
      { active: false },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
