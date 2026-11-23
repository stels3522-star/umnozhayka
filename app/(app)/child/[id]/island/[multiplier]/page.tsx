import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AppHeader } from "@/components/AppHeader";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import {
  getIslandName,
  isIslandMultiplier,
} from "@/lib/islands";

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
    title: `Остров ${getIslandName(numericMultiplier)}`,
    description: `Скоро здесь появится урок умножения на ${numericMultiplier}.`,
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

  const islandName = getIslandName(numericMultiplier);

  return (
    <>
      <AppHeader active="dashboard" />

      <main className="page-shell py-8 sm:py-12">
        <Link
          href={`/child/${id}`}
          className="inline-flex min-h-touch items-center gap-2 rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
        >
          <span aria-hidden="true">←</span>
          К карте островов
        </Link>

        <Card
          padding="lg"
          className="mt-5 overflow-hidden border-primary/20"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
              Скоро
            </p>
            <h1 className="mt-2 text-h1">Остров {islandName}</h1>
            <p className="mt-3 text-lg text-ink-muted">
              Здесь будет изучение таблицы умножения на{" "}
              {numericMultiplier}. Эта страница появится на следующем
              этапе.
            </p>

            <div className="mt-6 inline-flex items-center gap-3 rounded-control bg-primary-soft px-5 py-3">
              <span className="font-heading text-h2 font-extrabold text-primary-active">
                ×{numericMultiplier}
              </span>
              <span className="text-sm font-semibold text-ink-muted">
                Твой следующий шаг
              </span>
            </div>

            <div className="mt-6">
              <Link
                href={`/child/${id}`}
                className={buttonVariants({ variant: "secondary" })}
              >
                ← Вернуться к карте
              </Link>
            </div>
          </div>
        </Card>
      </main>
    </>
  );
}
