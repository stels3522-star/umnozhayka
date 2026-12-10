import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { ChildAnalytics } from "@/components/parent/ChildAnalytics";
import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { createPageMetadata } from "@/lib/seo";
import { isUuid } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface AnalyticsPageProps {
  params: Promise<{ childId: string }>;
}

export async function generateMetadata({
  params,
}: AnalyticsPageProps): Promise<Metadata> {
  const { childId } = await params;
  const path = isUuid(childId)
    ? `/parent/analytics/${childId}`
    : "/parent";

  return createPageMetadata({
    title: "Аналитика прогресса — Умножай-ка",
    description:
      "Подробная статистика обучения: время, точность, топ ошибок ребёнка.",
    path,
    keywords: [
      "аналитика прогресса",
      "статистика обучения",
      "ошибки ребёнка",
      "таблица умножения",
    ],
    noindex: true,
  });
}

export default async function ParentAnalyticsPage({
  params,
}: AnalyticsPageProps) {
  const { childId } = await params;

  if (!isUuid(childId)) {
    notFound();
  }

  const parentId = await getParentIdFromCookies();

  if (!parentId || !isUuid(parentId)) {
    redirect("/login");
  }

  const child = await prisma.child.findUnique({
    where: { id: childId },
    select: { id: true, parentId: true },
  });

  if (!child || child.parentId !== parentId) {
    notFound();
  }

  return <ChildAnalytics childId={child.id} />;
}
