import { NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { isUuid } from '@/lib/utils'

const STARS_PER_VICTORY = 3
const LAST_ISLAND_MULTIPLIER = 9

interface CompleteBattleBody {
  childId?: unknown
  multiplier?: unknown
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

    const { childId, multiplier } =
      rawBody as CompleteBattleBody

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
      multiplier > LAST_ISLAND_MULTIPLIER
    ) {
      return NextResponse.json(
        { error: 'Invalid multiplier' },
        { status: 400 },
      )
    }

    const child = await prisma.child.findUnique({
      where: { id: childId },
      select: {
        id: true,
        totalStars: true,
        currentMultiplier: true,
      },
    })

    if (!child) {
      return NextResponse.json(
        { error: 'Child not found' },
        { status: 404 },
      )
    }

    const totalStars =
      Math.max(0, child.totalStars ?? 0) + STARS_PER_VICTORY
    const currentMultiplier = child.currentMultiplier ?? 2
    const nextMultiplier = Math.max(
      currentMultiplier,
      Math.min(multiplier + 1, LAST_ISLAND_MULTIPLIER),
    )
    const hasNextIsland = multiplier < LAST_ISLAND_MULTIPLIER

    // Прогресс и награды обновляем одной транзакцией.
    await prisma.$transaction([
      prisma.progress.upsert({
        where: {
          childId_multiplier: {
            childId,
            multiplier,
          },
        },
        update: {
          status: 'completed',
          completedAt: new Date(),
        },
        create: {
          childId,
          multiplier,
          status: 'completed',
          completedAt: new Date(),
        },
      }),
      prisma.child.update({
        where: { id: childId },
        data: {
          totalStars,
          currentMultiplier: nextMultiplier,
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      starsEarned: STARS_PER_VICTORY,
      totalStars,
      nextMultiplier,
      hasNextIsland,
    })
  } catch (error) {
    console.error('Error completing boss battle:', error)
    return NextResponse.json(
      { error: 'Failed to complete boss battle' },
      { status: 500 },
    )
  }
}
