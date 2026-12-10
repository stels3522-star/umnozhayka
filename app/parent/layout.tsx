import type { ReactNode } from "react";

import { AppHeader } from "@/components/AppHeader";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export default function ParentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <AppHeader active="parent" />
      <main className="page-shell py-10 sm:py-14">
        <Breadcrumbs />
        {children}
      </main>
    </>
  );
}
