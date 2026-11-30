import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AppHeader } from "@/components/AppHeader";
import { BossBattle } from "@/components/game/BossBattle";
import {
  getIslandTitle,
  isIslandMultiplier,
} from "@/lib/islands";
import { requireIslandAccess } from "@/lib/subscription-access";

export const dynamic = "force-dynamic";

interface BossPageProps {
  params: Promise<{ id: string; multiplier: string }>;
}

export async function generateMetadata({
  params,
}: BossPageProps): Promise<Metadata> {
  const { multiplier } = await params;
  const numericMultiplier = Number(multiplier);

  if (!isIslandMultiplier(numericMultiplier)) {
    return { title: "Остров не найден" };
  }

  return {
    title: `Битва с драконом — остров ${getIslandTitle(numericMultiplier)}`,
    description: `Битва с драконом Нехочухой за остров умножения на ${numericMultiplier}.`,
  };
}

export default async function BossPage({ params }: BossPageProps) {
  const { id, multiplier } = await params;
  const numericMultiplier = Number(multiplier);

  if (!isIslandMultiplier(numericMultiplier)) {
    notFound();
  }

  await requireIslandAccess(id, numericMultiplier);

  return (
    <>
      <AppHeader active="dashboard" />
      <BossBattle childId={id} multiplier={numericMultiplier} />
    </>
  );
}
