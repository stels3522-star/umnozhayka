import type { Metadata } from "next";

import { ParentSettingsForm } from "@/components/parent/ParentSettingsForm";
import type { SubscriptionInfo } from "@/lib/subscription";
import { findSubscriptionParent } from "@/lib/subscription-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Настройки подписки",
  description:
    "Ежедневная цель, звуки, отчёты и годовая подписка семьи в «Умножай-ке».",
};

interface ParentSettingsPageProps {
  searchParams: Promise<{ parentId?: string }>;
}

export default async function ParentSettingsPage({
  searchParams,
}: ParentSettingsPageProps) {
  const { parentId } = await searchParams;

  let subscription: SubscriptionInfo | null = null;

  try {
    const parent = await findSubscriptionParent(parentId);

    if (parent) {
      subscription = {
        parentId: parent.id,
        status: parent.subscriptionStatus,
        expiresAt: parent.subscriptionExpiresAt?.toISOString() ?? null,
      };
    }
  } catch (error) {
    // Без базы страница всё равно должна открываться: карточка
    // подписки покажет, что данные временно недоступны.
    console.error("Error loading subscription for settings:", error);
  }

  return <ParentSettingsForm subscription={subscription} />;
}
