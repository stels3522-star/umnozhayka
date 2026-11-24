import { NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { isUuid } from '@/lib/utils'

interface BossMistakeBody {
  childId?: unknown
  multiplier?: unknown
  exampleResult?: unknown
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

    const { childId, multiplier, exampleResult } =
      rawBody as BossMistakeBody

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
      timesWrong,
    })
  } catch (error) {
    console.error('Error recording boss mistake:', error)
    return NextResponse.json(
      { error: 'Failed to record boss mistake' },
      { status: 500 },
    )
  }
}
