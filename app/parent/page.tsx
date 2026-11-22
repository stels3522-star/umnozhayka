import type { Metadata } from "next";

import { ParentDashboard } from "@/components/parent/ParentDashboard";

export const metadata: Metadata = {
  title: "Родительский кабинет",
  description:
    "Прогресс детей, звёзды, освоенные острова и точность ответов в «Умножай-ке».",
};

export default function ParentPage() {
  return <ParentDashboard />;
}
