import type { ReactNode } from "react";

/** Общая обёртка игровых страниц: шапка живёт внутри каждой страницы. */
export default function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="flex min-h-[100dvh] flex-col">{children}</div>;
}
