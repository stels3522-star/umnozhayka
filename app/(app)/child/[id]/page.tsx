import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { AppHeader } from "@/components/AppHeader";
import { ChildWorldMap } from "@/components/game/ChildWorldMap";
import { getChildById } from "@/lib/children";
import { prisma } from "@/lib/prisma";
import type { SubscriptionInfo } from "@/lib/subscription";
import { isUuid } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface ChildPageProps {
  params: Promise<{ id: string }>;
}

interface ChildSummary {
  id: string;
  name: string;
  currentMultiplier: number;
  totalStars: number;
  /** null — демо-профиль без родителя и без ограничений подписки. */
  subscription: SubscriptionInfo | null;
}

/**
 * Один запрос к БД на страницу: generateMetadata и сама страница
 * получают одного и того же ребёнка из React-кэша.
 */
const getChildSummary = cache(
  async (id: string): Promise<ChildSummary> => {
    // Старые демо-ссылки (/child/mia) не являются UUID из PostgreSQL.
    if (!isUuid(id)) {
      const demoChild = getChildById(id);

      return {
        id: demoChild.id,
        name: demoChild.name,
        currentMultiplier: 2,
        totalStars: 0,
        subscription: null,
      };
    }

    const child = await prisma.child.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        currentMultiplier: true,
        totalStars: true,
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

    return {
      id: child.id,
      name: child.name,
      currentMultiplier: child.currentMultiplier ?? 2,
      totalStars: Math.max(0, child.totalStars ?? 0),
      subscription: {
        parentId: child.parent.id,
        status: child.parent.subscriptionStatus,
        expiresAt:
          child.parent.subscriptionExpiresAt?.toISOString() ?? null,
      },
    };
  },
);

export async function generateMetadata({
  params,
}: ChildPageProps): Promise<Metadata> {
  const { id } = await params;
  const child = await getChildSummary(id);

  return {
    title: `${child.name} — карта островов`,
    description: `Острова умножения для ${child.name}: уроки, звёзды и битвы с драконом.`,
  };
}

export default async function ChildPage({ params }: ChildPageProps) {
  const { id } = await params;
  const child = await getChildSummary(id);

  return (
    <>
      <AppHeader active="dashboard" />
      <ChildWorldMap
        childId={child.id}
        childName={child.name}
        currentMultiplier={child.currentMultiplier}
        totalStars={child.totalStars}
        subscription={child.subscription}
      />
    </>
  );
}
