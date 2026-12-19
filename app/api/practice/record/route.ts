import { NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { isUuid } from '@/lib/utils'

const TOTAL_EXAMPLES = 10

interface RecordPracticeBody {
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
        { status: 400 },
      )
    }

    if (
      !rawBody ||
      typeof rawBody !== 'object' ||
      Array.isArray(rawBody)
    ) {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 },
      )
    }

    const { childId, multiplier, exampleResult, isCorrect } =
      rawBody as RecordPracticeBody

    if (typeof childId !== 'string' || !isUuid(childId)) {
      return NextResponse.json(
        { error: 'Invalid child id' },
        { status: 400 },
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
        { status: 400 },
      )
    }

    if (
      typeof exampleResult !== 'number' ||
      !Number.isInteger(exampleResult)
    ) {
      return NextResponse.json(
        { error: 'Invalid example result' },
        { status: 400 },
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
        { status: 400 },
      )
    }

    if (typeof isCorrect !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid answer status' },
        { status: 400 },
      )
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

    if (isCorrect) {
      let progress = await prisma.progress.findUnique({
        where: {
          childId_multiplier: {
            childId,
            multiplier,
          },
        },
      })

      if (!progress) {
        progress = await prisma.progress.create({
          data: {
            childId,
            multiplier,
            status: 'practicing',
            masteredResults: [exampleResult],
            trainedResults: [exampleResult],
            lastPracticedAt: new Date(),
          },
        })
      } else {
        const shouldMaster = !progress.masteredResults.includes(exampleResult)
        const shouldTrain = !progress.trainedResults.includes(exampleResult)

        progress = await prisma.progress.update({
          where: { id: progress.id },
          data: {
            ...(shouldMaster
              ? { masteredResults: { push: exampleResult } }
              : {}),
            ...(shouldTrain
              ? { trainedResults: { push: exampleResult } }
              : {}),
            status:
              progress.status === 'completed'
                ? 'completed'
                : 'practicing',
            lastPracticedAt: new Date(),
          },
        })
      }

      if (
        progress.trainedResults.length >= TOTAL_EXAMPLES &&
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

      // Пример больше не проблемный — убираем его из журнала ошибок.
      await prisma.mistakeLog.deleteMany({
        where: { childId, multiplier, exampleResult },
      })

      return NextResponse.json({
        success: true,
        mastered: true,
        masteredResults: progress.masteredResults,
        trainedResults: progress.trainedResults,
        isCompleted: progress.status === 'completed',
      })
    }

    const existingMistake = await prisma.mistakeLog.findFirst({
      where: { childId, multiplier, exampleResult },
    })

    let timesWrong: number

    if (existingMistake) {
      const updatedMistake = await prisma.mistakeLog.update({
        where: { id: existingMistake.id },
        data: {
          timesWrong: (existingMistake.timesWrong ?? 0) + 1,
          lastMistakeAt: new Date(),
        },
      })

      timesWrong = updatedMistake.timesWrong ?? 1
    } else {
      const createdMistake = await prisma.mistakeLog.create({
        data: {
          childId,
          multiplier,
          exampleResult,
        },
      })

      timesWrong = createdMistake.timesWrong ?? 1
    }

    return NextResponse.json({
      success: true,
      mastered: false,
      timesWrong,
    })
  } catch (error) {
    console.error('Error recording practice:', error)
    return NextResponse.json(
      { error: 'Failed to record practice' },
      { status: 500 },
    )
  }
}
