import { NextResponse } from "next/server";

import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/utils";

export async function GET() {
  const parentId = await getParentIdFromCookies();

  if (!parentId || !isUuid(parentId)) {
    return NextResponse.json(
      { error: "Сначала войдите" },
      { status: 401 },
    );
  }

  try {
    const children = await prisma.child.findMany({
      where: { parentId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        age: true,
        grade: true,
        avatarKey: true,
        totalStars: true,
        currentMultiplier: true,
        createdAt: true,
      },
    });

    return NextResponse.json(children);
  } catch (error) {
    console.error("Error fetching children:", error);

    return NextResponse.json(
      { error: "Не удалось загрузить профили детей." },
      { status: 500 },
    );
  }
}
