import { NextResponse } from "next/server";

import { hasAdminAccess } from "@/lib/admin-access";
import { setChildCookie } from "@/lib/child-auth";
import { prisma } from "@/lib/prisma";
import { isSubscriptionActive } from "@/lib/subscription";

interface PinLoginBody {
  pin?: unknown;
}

function wrongPinResponse() {
  return NextResponse.json({ error: "Неверный PIN" }, { status: 401 });
}

export async function POST(request: Request) {
  let body: PinLoginBody;

  try {
    const parsed: unknown = await request.json();
    body =
      parsed && typeof parsed === "object"
        ? (parsed as PinLoginBody)
        : {};
  } catch {
    return wrongPinResponse();
  }

  const pin = typeof body.pin === "string" ? body.pin.trim() : "";

  if (!/^\d{4}$/.test(pin)) {
    return wrongPinResponse();
  }

  try {
    const child = await prisma.child.findUnique({
      where: { pin },
      select: {
        id: true,
        name: true,
        parent: {
          select: {
            id: true,
            email: true,
            subscriptionStatus: true,
            subscriptionExpiresAt: true,
            promoCodeUsed: true,
          },
        },
      },
    });

    if (!child) {
      return wrongPinResponse();
    }

    const subscriptionActive =
      isSubscriptionActive({
        status: child.parent.subscriptionStatus,
        expiresAt: child.parent.subscriptionExpiresAt,
      }) || hasAdminAccess(child.parent);

    // Вход не блокируем при истёкшей подписке: бесплатный остров ×2
    // должен оставаться доступным, а платные острова проверяет
    // requireIslandAccess на своей странице.
    const response = NextResponse.json({
      success: true,
      childId: child.id,
      childName: child.name,
      subscriptionActive,
    });

    setChildCookie(response, child.id);

    return response;
  } catch (error) {
    console.error("Error logging in by PIN:", error);

    return NextResponse.json(
      { error: "Не удалось войти. Попробуйте ещё раз." },
      { status: 500 },
    );
  }
}
