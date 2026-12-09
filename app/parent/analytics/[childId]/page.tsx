import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { ChildAnalytics } from "@/components/parent/ChildAnalytics";
import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Аналитика ребёнка",
  description:
    "Подробная статистика обучения: время в приложении, точность по островам и топ ошибок.",
};

interface AnalyticsPageProps {
  params: Promise<{ childId: string }>;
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
