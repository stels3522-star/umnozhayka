import { NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { isUuid } from '@/lib/utils'

const TOTAL_EXAMPLES = 10

interface SaveProgressBody {
  childId?: unknown
  multiplier?: unknown
  exampleResult?: unknown
  isCorrect?: unknown
}

export async function POST(request: Request) {
  try {
    let rawBody: unknown

    try {
      rawBody = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      )
    }

    if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      )
    }

    const { childId, multiplier, exampleResult, isCorrect } =
      rawBody as SaveProgressBody

    // Не-UUID идентификатор не может быть id ребёнка в PostgreSQL.
    if (typeof childId !== 'string' || !isUuid(childId)) {
      return NextResponse.json(
        { error: 'Invalid child id' },
        { status: 400 }
      )
    }

    if (
      typeof multiplier !== 'number' ||
      !Number.isInteger(multiplier) ||
      multiplier < 2 ||
      multiplier > 9
    ) {
      return NextResponse.json(
        { error: 'Invalid multiplier' },
        { status: 400 }
      )
    }

    if (
      typeof exampleResult !== 'number' ||
      !Number.isInteger(exampleResult)
    ) {
      return NextResponse.json(
        { error: 'Invalid example result' },
        { status: 400 }
      )
    }

    const multiplicand = exampleResult / multiplier

    if (
      !Number.isInteger(multiplicand) ||
      multiplicand < 1 ||
      multiplicand > 10
    ) {
      return NextResponse.json(
        { error: 'Invalid example result' },
        { status: 400 }
      )
    }

    if (typeof isCorrect !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid answer status' },
        { status: 400 }
      )
    }

    // Найти или создать запись прогресса для этого множителя.
    let progress = await prisma.progress.upsert({
      where: {
        childId_multiplier: {
          childId,
          multiplier,
        },
      },
      update: {},
      create: {
        childId,
        multiplier,
        status: 'learning',
      },
    })

    // Если пример решён правильно — добавить результат в masteredResults.
    if (isCorrect && !progress.masteredResults.includes(exampleResult)) {
      progress = await prisma.progress.update({
        where: { id: progress.id },
        data: {
          masteredResults: {
            push: exampleResult,
          },
        },
      })
    }

    // Если все 10 примеров освоены — отметить остров пройденным.
    if (
      progress.masteredResults.length >= TOTAL_EXAMPLES &&
      progress.status !== 'completed'
    ) {
      progress = await prisma.progress.update({
        where: { id: progress.id },
        data: {
          status: 'completed',
          completedAt: new Date(),
        },
      })
    }

    return NextResponse.json({
      success: true,
      masteredResults: progress.masteredResults,
      status: progress.status,
      isCompleted: progress.status === 'completed',
    })
  } catch (error) {
    console.error('Error saving progress:', error)
    return NextResponse.json(
      { error: 'Failed to save progress' },
      { status: 500 }
    )
  }
}
