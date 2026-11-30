import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AppHeader } from "@/components/AppHeader";
import { PracticeSession } from "@/components/game/PracticeSession";
import {
  getIslandTitle,
  isIslandMultiplier,
} from "@/lib/islands";
import { requireIslandAccess } from "@/lib/subscription-access";

export const dynamic = "force-dynamic";

interface PracticePageProps {
  params: Promise<{ id: string; multiplier: string }>;
}

export async function generateMetadata({
  params,
}: PracticePageProps): Promise<Metadata> {
  const { multiplier } = await params;
  const numericMultiplier = Number(multiplier);

  if (!isIslandMultiplier(numericMultiplier)) {
    return { title: "Остров не найден" };
  }

  return {
    title: `Тренировка — остров ${getIslandTitle(numericMultiplier)}`,
    description: `Тренировка умножения на ${numericMultiplier}: случайные примеры, подсказки и учёт ошибок без таймера.`,
  };
}

export default async function PracticePage({
  params,
}: PracticePageProps) {
  const { id, multiplier } = await params;
  const numericMultiplier = Number(multiplier);

  if (!isIslandMultiplier(numericMultiplier)) {
    notFound();
  }

  await requireIslandAccess(id, numericMultiplier);

  return (
    <>
      <AppHeader active="dashboard" />
      <PracticeSession childId={id} multiplier={numericMultiplier} />
    </>
  );
}
