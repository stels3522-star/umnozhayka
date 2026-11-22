import type { ReactNode } from "react";

import { AppHeader } from "@/components/AppHeader";

export default function ParentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <AppHeader active="parent" />
      <main className="page-shell py-10 sm:py-14">{children}</main>
    </>
  );
}
