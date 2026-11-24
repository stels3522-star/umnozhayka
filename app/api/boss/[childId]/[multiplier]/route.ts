import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const BOSS_EXAMPLES = 7
const TOTAL_EXAMPLES = 10

interface RouteContext {
  params: Promise<{ childId: string; multiplier: string }>
}

interface BossExample {
  id: string
  multiplier: number
  multiplicand: number
  result: number
}

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items]

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }

  return result
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { multiplier: rawMultiplier } = await params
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

    const allExamples: BossExample[] = Array.from(
      { length: TOTAL_EXAMPLES },
      (_, index) => {
        const multiplicand = index + 1

        return {
          id: `${multiplier}x${multiplicand}`,
          multiplier,
          multiplicand,
          result: multiplier * multiplicand,
        }
      },
    )

    const examples = shuffle(allExamples).slice(0, BOSS_EXAMPLES)

    return NextResponse.json({
      examples,
      totalExamples: BOSS_EXAMPLES,
    })
  } catch (error) {
    console.error('Error generating boss battle:', error)
    return NextResponse.json(
      { error: 'Failed to generate boss battle' },
      { status: 500 },
    )
  }
}
