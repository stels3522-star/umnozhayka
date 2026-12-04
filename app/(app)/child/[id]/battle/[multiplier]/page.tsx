import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AppHeader } from "@/components/AppHeader";
import { BattleSession } from "@/components/game/BattleSession";
import { getChildDisplay } from "@/lib/children-server";
import { requireIslandAccess } from "@/lib/subscription-access";
import { isValidMultiplier } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface BattlePageProps {
  params: Promise<{ id: string; multiplier: string }>;
}

export async function generateMetadata({
  params,
}: BattlePageProps): Promise<Metadata> {
  const { id, multiplier } = await params;
  const child = await getChildDisplay(id);

  return {
    title: `Битва ×${multiplier} — ${child.name}`,
    description: `Битва с драконом Нехочухой на острове ${multiplier}.`,
  };
}

export default async function BattlePage({
  params,
}: BattlePageProps) {
  const { id, multiplier } = await params;
  const numericMultiplier = Number(multiplier);

  if (!isValidMultiplier(numericMultiplier)) {
    notFound();
  }

  await requireIslandAccess(id, numericMultiplier);

  const child = await getChildDisplay(id);

  return (
    <>
      <AppHeader active="dashboard" />
      <BattleSession
        childId={child.id}
        childName={child.name}
        multiplier={numericMultiplier}
      />
    </>
  );
}
