import { NextResponse } from "next/server";

import { isEmailConfigured, sendEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

interface SendCodeBody {
  email?: unknown;
}

/**
 * Отправляет 6-значный код входа на email родителя.
 *
 * Код живёт 10 минут. Повторная отправка — не чаще раза в минуту.
 * Для незарегистрированного email возвращаем тот же ответ, чтобы
 * нельзя было перебором узнать список аккаунтов.
 */
export async function POST(request: Request) {
  let body: SendCodeBody;

  try {
    const parsed: unknown = await request.json();
    body = parsed && typeof parsed === "object" ? (parsed as SendCodeBody) : {};
  } catch {
    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Введите корректный email." },
      { status: 400 },
    );
  }

  try {
    const parent = await prisma.parent.findUnique({
      where: { email },
      select: { id: true },
    });

    // Не раскрываем, зарегистрирован ли email.
    if (!parent) {
      return NextResponse.json({ ok: true });
    }

    const latest = await prisma.authCode.findFirst({
      where: { email },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    });

    if (
      latest?.createdAt &&
      Date.now() - latest.createdAt.getTime() < RESEND_COOLDOWN_MS
    ) {
      return NextResponse.json({ ok: true });
    }

    if (!isEmailConfigured()) {
      console.error("[auth] SMTP не настроен: код входа не отправлен");
      return NextResponse.json(
        { error: "Отправка писем временно недоступна. Попробуйте позже." },
        { status: 503 },
      );
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + CODE_TTL_MS);

    // Старые коды больше не нужны: действует только последний.
    await prisma.authCode.deleteMany({ where: { email } });
    const authCode = await prisma.authCode.create({
      data: { email, code, expiresAt },
      select: { id: true },
    });

    try {
      await sendEmail(
        email,
        "Код входа в Умножай-ка",
        `Ваш код для входа: ${code}. Код действителен 10 минут.`,
      );
    } catch (error) {
      // Не оставляем код, который не удалось доставить.
      await prisma.authCode
        .delete({ where: { id: authCode.id } })
        .catch(() => undefined);
      console.error("[auth] Не удалось отправить код", email, error);
      return NextResponse.json(
        { error: "Не удалось отправить письмо. Попробуйте ещё раз." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[auth] Ошибка отправки кода", email, error);
    return NextResponse.json(
      { error: "Не удалось отправить код. Попробуйте ещё раз." },
      { status: 500 },
    );
  }
}
