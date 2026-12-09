import { NextResponse } from "next/server";

import { getParentIdFromCookies } from "@/lib/parent-auth";
import {
  generatePin,
  isUniqueConstraintError,
  PIN_GENERATION_ATTEMPTS,
} from "@/lib/pin";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/utils";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, { params }: RouteContext) {
  const parentId = await getParentIdFromCookies();

  if (!parentId || !isUuid(parentId)) {
    return NextResponse.json(
      { error: "Сначала войдите" },
      { status: 401 },
    );
  }

  const { id } = await params;

  if (!isUuid(id)) {
    return NextResponse.json(
      { error: "Профиль не найден" },
      { status: 404 },
    );
  }

  try {
    for (let attempt = 0; attempt < PIN_GENERATION_ATTEMPTS; attempt += 1) {
      const pin = generatePin();

      try {
        const result = await prisma.child.updateMany({
          where: { id, parentId },
          data: { pin },
        });

        if (result.count === 0) {
          return NextResponse.json(
            { error: "Профиль не найден" },
            { status: 404 },
          );
        }

        return NextResponse.json({ success: true, pin });
      } catch (error) {
        if (isUniqueConstraintError(error)) {
          continue;
        }

        throw error;
      }
    }

    throw new Error("Не удалось сгенерировать уникальный PIN.");
  } catch (error) {
    console.error("Error resetting child PIN:", error);

    return NextResponse.json(
      { error: "Не удалось сбросить PIN. Попробуйте ещё раз." },
      { status: 500 },
    );
  }
}
