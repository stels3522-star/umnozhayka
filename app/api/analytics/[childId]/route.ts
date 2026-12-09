import { NextResponse } from "next/server";

import { ISLAND_MULTIPLIERS } from "@/lib/islands";
import { getParentIdFromCookies } from "@/lib/parent-auth";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/utils";

export const dynamic = "force-dynamic";

const DAY_MS = 24 * 60 * 60 * 1000;
const HISTORY_DAYS = 30;
const TOP_MISTAKES_LIMIT = 10;

interface RouteContext {
  params: Promise<{ childId: string }>;
}

interface SessionRow {
  startedAt: Date;
  endedAt: Date | null;
  examplesSolved: number | null;
  correctAnswers: number | null;
}

/** Секунды сессии: по датам начала и конца. */
function sessionSeconds(session: SessionRow): number {
  if (!session.endedAt) return 0;

  return Math.max(
    0,
    Math.round(
      (session.endedAt.getTime() - session.startedAt.getTime()) / 1000,
    ),
  );
}

function toMinutes(seconds: number): number {
  return Math.round(seconds / 60);
}

/** UTC-ключ дня в формате YYYY-MM-DD. */
function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Оценка звёзд по серверным данным.
 *
 * В БД нет счётчика звёзд по острову: есть только статус и список
 * освоенных примеров. Поэтому completed = 3 звезды, 8+ примеров —
 * 2 звезды, 3+ примера — 1 звезда.
 */
function estimateStars(status: string, mastered: number): number {
  if (status === "completed") return 3;
  if (mastered >= 8) return 2;
  if (mastered >= 3) return 1;
  return 0;
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { childId } = await params;

    if (!isUuid(childId)) {
      return NextResponse.json(
        { error: "Invalid child id" },
        { status: 400 },
      );
    }

    const parentId = await getParentIdFromCookies();

    if (!parentId || !isUuid(parentId)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const child = await prisma.child.findUnique({
      where: { id: childId },
      select: { id: true, name: true, parentId: true },
    });

    if (!child || child.parentId !== parentId) {
      return NextResponse.json(
        { error: "Child not found" },
        { status: 404 },
      );
    }

    const [sessions, progress, mistakes] = await Promise.all([
      prisma.session.findMany({
        where: { childId },
        select: {
          startedAt: true,
          endedAt: true,
          examplesSolved: true,
          correctAnswers: true,
        },
        orderBy: { startedAt: "asc" },
      }),
      prisma.progress.findMany({
        where: { childId },
      }),
      prisma.mistakeLog.findMany({
        where: { childId },
        orderBy: { timesWrong: "desc" },
      }),
    ]);

    const now = Date.now();
    const last7Cutoff = now - 7 * DAY_MS;
    const last30Cutoff = now - 30 * DAY_MS;

    let totalSeconds = 0;
    let last7Seconds = 0;
    let last30Seconds = 0;

    for (const session of sessions) {
      const seconds = sessionSeconds(session);
      totalSeconds += seconds;

      const startedAt = session.startedAt.getTime();
      if (startedAt >= last7Cutoff) last7Seconds += seconds;
      if (startedAt >= last30Cutoff) last30Seconds += seconds;
    }

    // График по дням: всегда ровно 30 дней, включая сегодняшний.
    const dailyMap = new Map<
      string,
      { minutes: number; correct: number; wrong: number }
    >();

    for (let offset = HISTORY_DAYS - 1; offset >= 0; offset -= 1) {
      const date = new Date(now - offset * DAY_MS);
      dailyMap.set(dayKey(date), { minutes: 0, correct: 0, wrong: 0 });
    }

    for (const session of sessions) {
      const entry = dailyMap.get(dayKey(session.startedAt));
      if (!entry) continue;

      entry.minutes += sessionSeconds(session) / 60;
      entry.correct += session.correctAnswers ?? 0;
      entry.wrong += Math.max(
        0,
        (session.examplesSolved ?? 0) -
          (session.correctAnswers ?? 0),
      );
    }

    const dailyActivity = Array.from(
      dailyMap,
      ([date, value]) => ({
        date,
        minutes: Math.round(value.minutes),
        correct: value.correct,
        wrong: value.wrong,
      }),
    );

    const mistakesByMultiplier = new Map<number, number>();
    for (const mistake of mistakes) {
      mistakesByMultiplier.set(
        mistake.multiplier,
        (mistakesByMultiplier.get(mistake.multiplier) ?? 0) +
          (mistake.timesWrong ?? 1),
      );
    }

    const islands = ISLAND_MULTIPLIERS.map((multiplier) => {
      const row = progress.find(
        (item) => item.multiplier === multiplier,
      );
      const masteredSet = new Set(row?.masteredResults ?? []);
      const mastered = masteredSet.size;
      const wrong = mistakesByMultiplier.get(multiplier) ?? 0;
      const attempts = mastered + wrong;

      return {
        multiplier,
        stars: estimateStars(row?.status ?? "learning", mastered),
        accuracy:
          attempts > 0
            ? Math.round((mastered / attempts) * 100)
            : 0,
        attempts,
      };
    });

    const topMistakes = mistakes
      .slice(0, TOP_MISTAKES_LIMIT)
      .map((mistake) => {
        const multiplicand =
          mistake.exampleResult % mistake.multiplier === 0
            ? mistake.exampleResult / mistake.multiplier
            : null;

        return {
          example:
            multiplicand === null
              ? `${mistake.multiplier} × ?`
              : `${mistake.multiplier} × ${multiplicand}`,
          // В текущей схеме ответ ребёнка не сохраняется — только
          // правильный результат и число ошибок.
          wrongAnswer: null,
          count: mistake.timesWrong ?? 1,
          correctAnswer: mistake.exampleResult,
        };
      });

    return NextResponse.json({
      childName: child.name,
      totalSessions: sessions.length,
      totalMinutes: toMinutes(totalSeconds),
      last7DaysMinutes: toMinutes(last7Seconds),
      last30DaysMinutes: toMinutes(last30Seconds),
      islands,
      topMistakes,
      dailyActivity,
    });
  } catch (error) {
    console.error("Error loading analytics:", error);

    return NextResponse.json(
      { error: "Failed to load analytics" },
      { status: 500 },
    );
  }
}
