import type { Metadata } from "next";

import { ParentSettingsForm } from "@/components/parent/ParentSettingsForm";

export const metadata: Metadata = {
  title: "Настройки подписки",
  description:
    "Ежедневная цель, звуки, отчёты и тариф семьи в «Умножай-ке».",
};

export default function ParentSettingsPage() {
  return <ParentSettingsForm />;
}
