import { NextResponse } from "next/server";

import { setParentCookie } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_PATTERN = /^\d{6}$/;
const MAX_ATTEMPTS = 5;

interface VerifyCodeBody {
  email?: unknown;
  code?: unknown;
}

function invalidCodeResponse() {
  return NextResponse.json(
    { error: "Неверный или истёкший код. Запросите новый." },
    { status: 400 },
  );
}

/**
 * Проверяет код из письма и открывает сессию родителя.
 *
 * В проекте нет NextAuth: сессия — это та же httpOnly-cookie parentId,
 * что и раньше. Код одноразовый, после 5 ошибок удаляется.
 */
export async function POST(request: Request) {
  let body: VerifyCodeBody;

  try {
    const parsed: unknown = await request.json();
    body =
      parsed && typeof parsed === "object" ? (parsed as VerifyCodeBody) : {};
  } catch {
    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const code = typeof body.code === "string" ? body.code.trim() : "";

  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Введите корректный email." },
      { status: 400 },
    );
  }

  if (!CODE_PATTERN.test(code)) {
    return NextResponse.json(
      { error: "Код состоит из 6 цифр." },
      { status: 400 },
    );
  }

  try {
    const authCode = await prisma.authCode.findFirst({
      where: { email },
      orderBy: { createdAt: "desc" },
    });

    if (!authCode || authCode.expiresAt.getTime() <= Date.now()) {
      if (authCode) {
        await prisma.authCode
          .delete({ where: { id: authCode.id } })
          .catch(() => undefined);
      }
      return invalidCodeResponse();
    }

    if (authCode.attempts >= MAX_ATTEMPTS) {
      await prisma.authCode
        .delete({ where: { id: authCode.id } })
        .catch(() => undefined);
      return invalidCodeResponse();
    }

    if (authCode.code !== code) {
      const attempts = authCode.attempts + 1;

      if (attempts >= MAX_ATTEMPTS) {
        await prisma.authCode
          .delete({ where: { id: authCode.id } })
          .catch(() => undefined);
      } else {
        await prisma.authCode.update({
          where: { id: authCode.id },
          data: { attempts },
        });
      }

      return invalidCodeResponse();
    }

    // Код одноразовый: удаляем все коды этого email.
    await prisma.authCode.deleteMany({ where: { email } });

    const parent = await prisma.parent.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    if (!parent) {
      return NextResponse.json(
        { error: "Аккаунт не найден." },
        { status: 404 },
      );
    }

    const response = NextResponse.json({
      ok: true,
      user: { email: parent.email },
    });

    setParentCookie(response, parent.id);

    return response;
  } catch (error) {
    console.error("[auth] Ошибка проверки кода", email, error);
    return NextResponse.json(
      { error: "Не удалось войти. Попробуйте ещё раз." },
      { status: 500 },
    );
  }
}
