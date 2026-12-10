import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { getChildIdFromCookies } from "@/lib/child-auth";
import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/utils";

/** Все страницы профиля ребёнка приватны и не должны попадать в индекс. */
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

interface ChildLayoutProps {
  children: ReactNode;
  params: Promise<{ id: string }>;
}

/**
 * Пускает в профиль ребёнка только его самого (cookie childId)
 * или родителя этого ребёнка. Остальных отправляем на вход по PIN.
 */
export default async function ChildLayout({
  children,
  params,
}: ChildLayoutProps) {
  const { id } = await params;

  if (!isUuid(id)) {
    redirect("/pin");
  }

  const childId = await getChildIdFromCookies();

  if (childId === id) {
    return <>{children}</>;
  }

  const parentId = await getParentIdFromCookies();

  if (parentId && isUuid(parentId)) {
    const child = await prisma.child.findUnique({
      where: { id },
      select: { parentId: true },
    });

    if (child?.parentId === parentId) {
      return <>{children}</>;
    }
  }

  redirect("/pin");
}
