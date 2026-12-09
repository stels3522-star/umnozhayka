import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

export const CHILD_COOKIE_NAME = "childId";

/** Срок жизни cookie входа ребёнка — 30 дней. */
export const CHILD_COOKIE_MAX_AGE = 30 * 24 * 60 * 60;

/** Читает id ребёнка из httpOnly-cookie. */
export async function getChildIdFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(CHILD_COOKIE_NAME)?.value;

  return value && value.length > 0 ? value : null;
}

/** Устанавливает cookie входа ребёнка в ответ API. */
export function setChildCookie(
  response: NextResponse,
  childId: string,
): void {
  response.cookies.set({
    name: CHILD_COOKIE_NAME,
    value: childId,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CHILD_COOKIE_MAX_AGE,
  });
}
