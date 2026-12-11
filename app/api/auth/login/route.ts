import { NextResponse } from "next/server";

/**
 * Старый вход по одному email отключён: теперь для входа нужен
 * одноразовый код из письма (/api/auth/send-code + verify-code).
 * Эндпоинт оставлен, чтобы старые клиенты получили понятный ответ.
 */
export async function POST() {
  return NextResponse.json(
    {
      error:
        "Вход по email без кода отключён. Запросите код на странице входа.",
    },
    { status: 410 },
  );
}
