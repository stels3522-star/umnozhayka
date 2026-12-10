import type { Metadata } from "next";
import type { ReactNode } from "react";

import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Вход в Умножай-ка — введи PIN-код",
  description:
    "Войди в свой профиль Умножай-ка по PIN-коду и продолжай тренировку таблицы умножения.",
  path: "/pin",
  keywords: [
    "вход в Умножай-ка",
    "PIN-код",
    "таблица умножения для детей",
    "профиль ребёнка",
  ],
});

export default function PinLayout({ children }: { children: ReactNode }) {
  return children;
}
