import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AppHeader } from "@/components/AppHeader";
import { BossCharacter } from "@/components/characters/BossCharacter";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import {
  getIslandTitle,
  isIslandMultiplier,
} from "@/lib/islands";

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

  return (
    <>
      <AppHeader active="dashboard" />
      <main className="page-shell py-8 sm:py-12">
        <div className="mx-auto max-w-2xl">
          <Link
            href={`/child/${id}`}
            className="inline-flex min-h-touch items-center gap-2 rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
          >
            <span aria-hidden="true">←</span>
            К карте островов
          </Link>

          <Card
            padding="lg"
            className="mt-6 border-success/30 bg-success-soft/30 text-center"
          >
            <BossCharacter mood="idle" className="w-44 sm:w-56" />

            <p className="mt-4 text-sm font-extrabold uppercase tracking-[0.18em] text-success-text">
              Скоро
            </p>
            <h1 className="mt-2 text-h1">Битва с драконом!</h1>
            <p className="mt-3 text-lg text-ink-muted">
              Все примеры на ×{numericMultiplier} освоены, а дракон
              Нехочуха уже ждёт встречи. Битва появится на следующем
              этапе.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href={`/child/${id}/island/${numericMultiplier}/practice`}
                className={buttonVariants({ variant: "secondary" })}
              >
                Ещё потренироваться
              </Link>
              <Link
                href={`/child/${id}`}
                className={buttonVariants()}
              >
                ← Вернуться к карте
              </Link>
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}
