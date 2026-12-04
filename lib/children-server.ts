import { notFound } from "next/navigation";
import { cache } from "react";

import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/utils";

/**
 * Загружает имя реального ребёнка для серверных страниц игры.
 * Демо-ссылки с не-UUID id больше не поддерживаются.
 */
export const getChildDisplay = cache(
  async (id: string): Promise<{ id: string; name: string }> => {
    if (!isUuid(id)) {
      notFound();
    }

    const child = await prisma.child.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!child) {
      notFound();
    }

    return child;
  },
);
