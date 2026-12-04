import { NextResponse } from "next/server";

import { setParentCookie } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";

interface LoginBody {
  email?: unknown;
}

export async function POST(request: Request) {
  let body: LoginBody;

  try {
    const parsed: unknown = await request.json();
    body = parsed && typeof parsed === "object" ? (parsed as LoginBody) : {};
  } catch {
    return NextResponse.json(
      { error: "Некорректный запрос." },
      { status: 400 },
    );
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!email || !email.includes("@")) {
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

    if (!parent) {
      return NextResponse.json(
        { error: "Аккаунт не найден" },
        { status: 404 },
      );
    }

    const response = NextResponse.json({ success: true });
    setParentCookie(response, parent.id);

    return response;
  } catch (error) {
    console.error("Error logging in parent:", error);

    return NextResponse.json(
      { error: "Не удалось войти. Попробуйте ещё раз." },
      { status: 500 },
    );
  }
}
