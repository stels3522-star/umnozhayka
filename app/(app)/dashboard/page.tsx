import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AppHeader } from "@/components/AppHeader";
import { DashboardProfiles } from "@/components/DashboardProfiles";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { serializeChild } from "@/lib/children";
import { MAX_CHILDREN } from "@/lib/family";
import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { createPageMetadata } from "@/lib/seo";
import { isUuid } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  title: "Профили детей — Умножай-ка",
  description:
    "Выберите профиль ребёнка и продолжите путешествие по островам умножения.",
  path: "/dashboard",
  noindex: true,
});

const CHILD_SELECT = {
  id: true,
  name: true,
  age: true,
  grade: true,
  avatarKey: true,
  totalStars: true,
  currentMultiplier: true,
  createdAt: true,
} as const;

export default async function DashboardPage() {
  const parentId = await getParentIdFromCookies();

  const parent =
    parentId && isUuid(parentId)
      ? await prisma.parent.findUnique({
          where: { id: parentId },
          select: {
            id: true,
            children: {
              orderBy: { createdAt: "asc" },
              select: CHILD_SELECT,
            },
          },
        })
      : null;

  if (parent && parent.children.length === 0) {
    redirect("/onboarding");
  }

  return (
    <>
      <AppHeader active="dashboard" />

      <main className="page-shell py-10 sm:py-14">
        <div className="max-w-2xl">
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
            С возвращением!
          </p>
          <h1 className="mt-2 text-h1">Кто сегодня учится?</h1>
          <p className="mt-3 text-lg text-ink-muted">
            Выберите профиль — звёзды, освоенные острова и
            точность сохранятся.
          </p>
        </div>

        {parent ? (
          <DashboardProfiles
            childProfiles={parent.children.map(serializeChild)}
          />
        ) : (
          <Card className="mt-8 border-dashed border-primary/30 bg-primary-soft/40 text-center">
            <p className="font-heading text-xl font-bold text-ink">
              Войдите, чтобы увидеть профили детей
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              После входа здесь появятся профили ваших детей и их
              прогресс.
            </p>
            <Link
              href="/login"
              className={buttonVariants({
                className: "mt-5",
              })}
            >
              Войти
            </Link>
          </Card>
        )}

        <div className="mt-10 rounded-card border border-dashed border-primary/30 bg-primary-soft/40 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <h2 className="text-h3">Нужен новый профиль?</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Добавьте до {MAX_CHILDREN} профилей детей — у каждого будет
              свой прогресс.
            </p>
          </div>
          <Link
            href="/onboarding"
            className={buttonVariants({
              variant: "secondary",
              className: "mt-4 sm:mt-0",
            })}
          >
            Добавить ребёнка
          </Link>
        </div>
      </main>
    </>
  );
}
