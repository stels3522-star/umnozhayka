import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

export const PARENT_COOKIE_NAME = "parentId";

/** Срок жизни cookie входа — 30 дней. */
export const PARENT_COOKIE_MAX_AGE = 30 * 24 * 60 * 60;

/** Читает id родителя из httpOnly-cookie. */
export async function getParentIdFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(PARENT_COOKIE_NAME)?.value;

  return value && value.length > 0 ? value : null;
}

/** Устанавливает cookie входа в ответ API. */
export function setParentCookie(
  response: NextResponse,
  parentId: string,
): void {
  response.cookies.set({
    name: PARENT_COOKIE_NAME,
    value: parentId,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: PARENT_COOKIE_MAX_AGE,
  });
}
