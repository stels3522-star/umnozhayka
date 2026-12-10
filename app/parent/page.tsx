import type { Metadata } from "next";

import { ParentDashboard } from "@/components/parent/ParentDashboard";
import { serializeChild, type ChildSummary } from "@/lib/children";
import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { createPageMetadata } from "@/lib/seo";
import { isUuid } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  title: "Родительский кабинет — Умножай-ка",
  description:
    "Управление профилями детей, настройка подписки и просмотр аналитики прогресса.",
  path: "/parent",
  keywords: [
    "родительский кабинет",
    "прогресс ребёнка",
    "аналитика обучения",
    "таблица умножения",
  ],
});

const CHILD_SELECT = {
  id: true,
  name: true,
  age: true,
  grade: true,
  avatarKey: true,
  totalStars: true,
  currentMultiplier: true,
  createdAt: true,
} as const;

export default async function ParentPage() {
  const parentId = await getParentIdFromCookies();

  let children: ChildSummary[] = [];

  if (parentId && isUuid(parentId)) {
    try {
      const records = await prisma.child.findMany({
        where: { parentId },
        orderBy: { createdAt: "asc" },
        select: CHILD_SELECT,
      });

      children = records.map(serializeChild);
    } catch (error) {
      console.error("Error loading parent children:", error);
    }
  }

  return <ParentDashboard initialChildren={children} />;
}
