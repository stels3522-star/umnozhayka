import type { Metadata } from "next";

import { ParentDashboard } from "@/components/parent/ParentDashboard";
import { serializeChild, type ChildSummary } from "@/lib/children";
import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Родительский кабинет",
  description:
    "Прогресс детей, звёзды, освоенные острова и точность ответов в «Умножай-ке».",
};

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
