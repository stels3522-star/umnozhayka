import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/utils";

/** Максимальная разумная длительность одной сессии — 12 часов. */
const MAX_SESSION_SECONDS = 12 * 60 * 60;

interface SessionBody {
  childId?: unknown;
  duration?: unknown;
}

/**
 * POST /api/sessions
 * Saves one chunk of time the child spent in the app.
 */
export async function POST(request: Request) {
  try {
    let rawBody: unknown;

    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 },
      );
    }

    if (
      !rawBody ||
      typeof rawBody !== "object" ||
      Array.isArray(rawBody)
    ) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }

    const { childId, duration } = rawBody as SessionBody;

    if (typeof childId !== "string" || !isUuid(childId)) {
      return NextResponse.json(
        { error: "Invalid child id" },
        { status: 400 },
      );
    }

    if (
      typeof duration !== "number" ||
      !Number.isInteger(duration) ||
      duration <= 0 ||
      duration > MAX_SESSION_SECONDS
    ) {
      return NextResponse.json(
        { error: "Invalid duration" },
        { status: 400 },
      );
    }

    const child = await prisma.child.findUnique({
      where: { id: childId },
      select: { id: true },
    });

    if (!child) {
      return NextResponse.json(
        { error: "Child not found" },
        { status: 404 },
      );
    }

    const endedAt = new Date();
    const startedAt = new Date(endedAt.getTime() - duration * 1000);

    await prisma.session.create({
      data: {
        childId,
        startedAt,
        endedAt,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error saving session:", error);

    return NextResponse.json(
      { error: "Failed to save session" },
      { status: 500 },
    );
  }
}
