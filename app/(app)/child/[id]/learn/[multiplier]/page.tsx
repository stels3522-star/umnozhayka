import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AppHeader } from "@/components/AppHeader";
import { LearnSession } from "@/components/game/LearnSession";
import { getChildById } from "@/lib/children";
import { requireIslandAccess } from "@/lib/subscription-access";
import { isValidMultiplier } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface LearnPageProps {
  params: Promise<{ id: string; multiplier: string }>;
}

export async function generateMetadata({
  params,
}: LearnPageProps): Promise<Metadata> {
  const { id, multiplier } = await params;
  const child = getChildById(id);

  return {
    title: `Урок ×${multiplier} — ${child.name}`,
    description: `Изучение множителя ${multiplier} вместе с Алёной.`,
  };
}

export default async function LearnPage({
  params,
}: LearnPageProps) {
  const { id, multiplier } = await params;
  const numericMultiplier = Number(multiplier);

  if (!isValidMultiplier(numericMultiplier)) {
    notFound();
  }

  await requireIslandAccess(id, numericMultiplier);

  const child = getChildById(id);

  return (
    <>
      <AppHeader active="dashboard" />
      <LearnSession
        childId={child.id}
        multiplier={numericMultiplier}
      />
    </>
  );
}
