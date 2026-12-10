import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Brand } from "@/components/Brand";
import { OnboardingForm } from "@/components/onboarding/OnboardingForm";
import { serializeChild } from "@/lib/children";
import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { createPageMetadata } from "@/lib/seo";
import { isUuid } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  title: "Профили детей — Умножай-ка",
  description:
    "Добавьте первый профиль ребёнка, чтобы начать путешествие по островам умножения.",
  path: "/onboarding",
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

export default async function OnboardingPage() {
  const parentId = await getParentIdFromCookies();

  if (!parentId || !isUuid(parentId)) {
    redirect("/login");
  }

  const parent = await prisma.parent.findUnique({
    where: { id: parentId },
    select: {
      fullName: true,
      children: {
        orderBy: { createdAt: "asc" },
        select: CHILD_SELECT,
      },
    },
  });

  if (!parent) {
    redirect("/login");
  }

  return (
    <main className="page-shell grid min-h-[100dvh] place-items-center py-10 sm:py-14">
      <div className="w-full max-w-2xl">
        <Brand />
        <OnboardingForm
          parentName={parent.fullName}
          initialChildren={parent.children.map(serializeChild)}
        />
      </div>
    </main>
  );
}
