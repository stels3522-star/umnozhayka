import { NextResponse } from "next/server";

import { ADMIN_PROMO_CODE, OWNER_EMAIL } from "@/lib/admin-access";
import { setParentCookie } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { SUBSCRIPTION_DAYS } from "@/lib/subscription";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY_MS = 24 * 60 * 60 * 1000;

interface RegisterBody {
  name?: unknown;
  email?: unknown;
  promoCode?: unknown;
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function POST(request: Request) {
  let body: RegisterBody;

  try {
    const parsed: unknown = await request.json();
    body = parsed && typeof parsed === "object" ? (parsed as RegisterBody) : {};
  } catch {
    return NextResponse.json(
      { error: "Некорректный запрос." },
      { status: 400 },
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const promoCode =
    typeof body.promoCode === "string" ? body.promoCode.trim() : "";

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Укажите имя родителя." },
      { status: 400 },
    );
  }

  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Введите корректный email." },
      { status: 400 },
    );
  }

  if (promoCode.length > 0 && promoCode !== ADMIN_PROMO_CODE) {
    return NextResponse.json(
      { error: "Неверный промокод." },
      { status: 400 },
    );
  }

  const hasPromoAccess = promoCode === ADMIN_PROMO_CODE;
  const hasFullAccess = hasPromoAccess || email === OWNER_EMAIL;
  const subscriptionExpiresAt = hasFullAccess
    ? new Date(Date.now() + SUBSCRIPTION_DAYS * DAY_MS)
    : null;

  try {
    const existingParent = await prisma.parent.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingParent) {
      return NextResponse.json(
        { error: "Такой email уже зарегистрирован" },
        { status: 409 },
      );
    }

    const parent = await prisma.parent.create({
      data: {
        fullName: name,
        email,
        // Вход в приложение выполняется только по email, пароль не используется.
        passwordHash: "",
        subscriptionStatus: hasFullAccess ? "active" : "free",
        subscriptionExpiresAt,
        promoCodeUsed: hasPromoAccess ? promoCode : null,
      },
      select: { id: true },
    });

    const response = NextResponse.json({
      success: true,
      parentId: parent.id,
    });

    setParentCookie(response, parent.id);

    return response;
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: "Такой email уже зарегистрирован" },
        { status: 409 },
      );
    }

    console.error("Error registering parent:", error);

    return NextResponse.json(
      { error: "Не удалось создать аккаунт. Попробуйте ещё раз." },
      { status: 500 },
    );
  }
}
