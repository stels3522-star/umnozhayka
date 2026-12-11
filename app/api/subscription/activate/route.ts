import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { SUBSCRIPTION_DAYS } from "@/lib/subscription";
import { findSubscriptionParent } from "@/lib/subscription-server";
import { isUuid } from "@/lib/utils";

interface ActivateBody {
  parentId?: unknown;
}

/**
 * Заглушка активации подписки для локальной разработки.
 * На production отключена: подписка активируется только после
 * подтверждённой оплаты через ЮKassa.
 * POST { parentId } → active на 365 дней.
 */
export async function POST(request: Request) {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_SUBSCRIPTION_STUB !== "true"
  ) {
    return NextResponse.json(
      {
        error:
          "Активация подписки доступна только после оплаты через ЮKassa.",
      },
      { status: 403 },
    );
  }

  let body: ActivateBody = {};

  try {
    const parsed: unknown = await request.json();

    if (parsed && typeof parsed === "object") {
      body = parsed as ActivateBody;
    }
  } catch {
    // Пустое тело допустимо: тогда активируем демо-родителя.
  }

  const parentId =
    typeof body.parentId === "string" ? body.parentId : undefined;

  if (parentId && !isUuid(parentId)) {
    return NextResponse.json(
      { error: "Некорректный parentId." },
      { status: 400 },
    );
  }

  try {
    const parent = await findSubscriptionParent(parentId);

    if (!parent) {
      return NextResponse.json(
        { error: "Родительский профиль не найден." },
        { status: 404 },
      );
    }

    const subscriptionExpiresAt = new Date(
      Date.now() + SUBSCRIPTION_DAYS * 24 * 60 * 60 * 1000,
    );

    await prisma.parent.update({
      where: { id: parent.id },
      data: {
        subscriptionStatus: "active",
        subscriptionExpiresAt,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error activating subscription:", error);

    return NextResponse.json(
      { error: "Не удалось активировать подписку. Попробуйте ещё раз." },
      { status: 500 },
    );
  }
}
