import { NextResponse } from "next/server";

import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/utils";

const MAX_CHILDREN = 3;

interface CreateChildBody {
  name?: unknown;
  age?: unknown;
}

export async function POST(request: Request) {
  const parentId = await getParentIdFromCookies();

  if (!parentId || !isUuid(parentId)) {
    return NextResponse.json(
      { error: "Сначала войдите" },
      { status: 401 },
    );
  }

  let body: CreateChildBody;

  try {
    const parsed: unknown = await request.json();
    body =
      parsed && typeof parsed === "object"
        ? (parsed as CreateChildBody)
        : {};
  } catch {
    return NextResponse.json(
      { error: "Некорректный запрос." },
      { status: 400 },
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const age =
    typeof body.age === "number" ? body.age : Number(body.age);

  if (name.length < 1) {
    return NextResponse.json(
      { error: "Укажите имя ребёнка." },
      { status: 400 },
    );
  }

  if (!Number.isInteger(age) || age < 1 || age > 18) {
    return NextResponse.json(
      { error: "Укажите возраст ребёнка от 1 до 18 лет." },
      { status: 400 },
    );
  }

  try {
    const parent = await prisma.parent.findUnique({
      where: { id: parentId },
      select: {
        id: true,
        _count: { select: { children: true } },
      },
    });

    if (!parent) {
      return NextResponse.json(
        { error: "Сначала войдите" },
        { status: 401 },
      );
    }

    if (parent._count.children >= MAX_CHILDREN) {
      return NextResponse.json(
        { error: "Достигнут лимит 3 профилей" },
        { status: 409 },
      );
    }

    const child = await prisma.child.create({
      data: {
        parentId: parent.id,
        name,
        age,
      },
      select: { id: true },
    });

    return NextResponse.json({ success: true, childId: child.id });
  } catch (error) {
    console.error("Error creating child:", error);

    return NextResponse.json(
      { error: "Не удалось создать профиль. Попробуйте ещё раз." },
      { status: 500 },
    );
  }
}
