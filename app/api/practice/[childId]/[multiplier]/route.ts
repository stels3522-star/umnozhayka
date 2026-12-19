import { NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { isUuid } from '@/lib/utils'

export const dynamic = 'force-dynamic'

const TOTAL_EXAMPLES = 10

interface RouteContext {
  params: Promise<{ childId: string; multiplier: string }>
}

interface PracticeExample {
  id: string
  multiplier: number
  multiplicand: number
  result: number
  previousMistakes: number
}

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items]

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }

  return result
}

function createExamples(
  multiplier: number,
  results: readonly number[],
  mistakeMap: Map<number, number>,
): PracticeExample[] {
  return results.map((result) => {
    const multiplicand = result / multiplier

    return {
      id: `${multiplier}x${multiplicand}`,
      multiplier,
      multiplicand,
      result,
      previousMistakes: mistakeMap.get(result) ?? 0,
    }
  })
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { childId, multiplier: rawMultiplier } = await params
    const multiplier = Number(rawMultiplier)

    if (
      !Number.isInteger(multiplier) ||
      multiplier < 2 ||
      multiplier > 9
    ) {
      return NextResponse.json(
        { error: 'Invalid multiplier' },
        { status: 400 },
      )
    }

    const allResults = Array.from(
      { length: TOTAL_EXAMPLES },
      (_, index) => multiplier * (index + 1),
    )

    // Не-UUID идентификатор не может быть id ребёнка в PostgreSQL.
    if (!isUuid(childId)) {
      return NextResponse.json({
        readyForBoss: false,
        examples: createExamples(
          multiplier,
          shuffle(allResults),
          new Map(),
        ),
        totalMastered: 0,
        totalNeeded: TOTAL_EXAMPLES,
      })
    }

    const child = await prisma.child.findUnique({
      where: { id: childId },
      select: { id: true },
    })

    if (!child) {
      return NextResponse.json(
        { error: 'Child not found' },
        { status: 404 },
      )
    }

    const [progress, mistakes] = await Promise.all([
      prisma.progress.findUnique({
        where: {
          childId_multiplier: {
            childId,
            multiplier,
          },
        },
      }),
      prisma.mistakeLog.findMany({
        where: { childId, multiplier },
      }),
    ])

    // Тренировка ориентируется только на результаты, решённые в самой
    // тренировке: masteredResults заполняется ещё на этапе изучения.
    const trained = progress?.trainedResults ?? []
    const trainedSet = new Set(trained)
    const notTrained = allResults.filter(
      (result) => !trainedSet.has(result),
    )
    const totalMastered = allResults.filter((result) =>
      trainedSet.has(result),
    ).length
    const mistakeMap = new Map(
      mistakes.map((mistake) => [
        mistake.exampleResult,
        mistake.timesWrong ?? 0,
      ]),
    )

    // Сначала проблемные примеры (чем больше ошибок, тем раньше),
    // внутри групп — случайный порядок.
    const withMistakes = shuffle(
      notTrained.filter((result) => mistakeMap.has(result)),
    ).sort(
      (a, b) => (mistakeMap.get(b) ?? 0) - (mistakeMap.get(a) ?? 0),
    )
    const fresh = shuffle(
      notTrained.filter((result) => !mistakeMap.has(result)),
    )
    const practiceOrder = [...withMistakes, ...fresh]

    // Всё освоено — можно переходить к боссу.
    if (practiceOrder.length === 0) {
      return NextResponse.json({
        readyForBoss: true,
        examples: [],
        totalMastered,
        totalNeeded: TOTAL_EXAMPLES,
      })
    }

    return NextResponse.json({
      readyForBoss: false,
      examples: createExamples(multiplier, practiceOrder, mistakeMap),
      totalMastered,
      totalNeeded: TOTAL_EXAMPLES,
    })
  } catch (error) {
    console.error('Error generating practice:', error)
    return NextResponse.json(
      { error: 'Failed to generate practice' },
      { status: 500 },
    )
  }
}
