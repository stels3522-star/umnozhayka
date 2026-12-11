import type { Metadata } from "next";

import { ParentSettingsForm } from "@/components/parent/ParentSettingsForm";
import { serializeChild, type ChildSummary } from "@/lib/children";
import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { createPageMetadata } from "@/lib/seo";
import type { SubscriptionInfo } from "@/lib/subscription";
import {
  findSubscriptionParent,
  toSubscriptionInfo,
} from "@/lib/subscription-server";
import { isUuid } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  title: "Настройки семьи — Умножай-ка",
  description:
    "Ежедневная цель, звуки, подписка и управление прогрессом детей.",
  path: "/parent/settings",
  keywords: [
    "настройки семьи",
    "подписка на тренажёр",
    "ежедневная цель",
    "таблица умножения",
  ],
});

interface ParentSettingsPageProps {
  searchParams: Promise<{ parentId?: string }>;
}

const CHILD_SELECT = {
  id: true,
  name: true,
  age: true,
  grade: true,
  avatarKey: true,
  totalStars: true,
  currentMultiplier: true,
  createdAt: true,
  pin: true,
} as const;

export default async function ParentSettingsPage({
  searchParams,
}: ParentSettingsPageProps) {
  const { parentId } = await searchParams;

  let subscription: SubscriptionInfo | null = null;
  let children: ChildSummary[] = [];

  const cookieParentId = await getParentIdFromCookies();

  try {
    // Вошедший родитель важнее query-параметра: иначе без ?parentId
    // страница показывала бы подписку первого родителя в базе.
    const parent = await findSubscriptionParent(cookieParentId ?? parentId);

    if (parent) {
      subscription = toSubscriptionInfo(parent);
    }
  } catch (error) {
    // Без базы страница всё равно должна открываться: карточка
    // подписки покажет, что данные временно недоступны.
    console.error("Error loading subscription for settings:", error);
  }

  if (cookieParentId && isUuid(cookieParentId)) {
    try {
      const records = await prisma.child.findMany({
        where: { parentId: cookieParentId },
        orderBy: { createdAt: "asc" },
        select: CHILD_SELECT,
      });

      children = records.map(serializeChild);
    } catch (error) {
      console.error("Error loading children for settings:", error);
    }
  }

  return (
    <ParentSettingsForm
      subscription={subscription}
      initialChildren={children}
    />
  );
}
