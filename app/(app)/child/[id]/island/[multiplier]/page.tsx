import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AppHeader } from "@/components/AppHeader";
import { IslandLesson } from "@/components/game/IslandLesson";
import {
  getIslandTitle,
  isIslandMultiplier,
} from "@/lib/islands";
import { requireIslandAccess } from "@/lib/subscription-access";

export const dynamic = "force-dynamic";

interface IslandPageProps {
  params: Promise<{ id: string; multiplier: string }>;
}

export async function generateMetadata({
  params,
}: IslandPageProps): Promise<Metadata> {
  const { multiplier } = await params;
  const numericMultiplier = Number(multiplier);

  if (!isIslandMultiplier(numericMultiplier)) {
    return { title: "Остров не найден" };
  }

  return {
    title: `Остров ${getIslandTitle(numericMultiplier)}`,
    description: `Изучение умножения на ${numericMultiplier}: наглядные примеры, сетка предметов и прогресс.`,
  };
}

export default async function IslandPage({
  params,
}: IslandPageProps) {
  const { id, multiplier } = await params;
  const numericMultiplier = Number(multiplier);

  if (!isIslandMultiplier(numericMultiplier)) {
    notFound();
  }

  await requireIslandAccess(id, numericMultiplier);

  return (
    <>
      <AppHeader active="dashboard" />
      <IslandLesson childId={id} multiplier={numericMultiplier} />
    </>
  );
}
