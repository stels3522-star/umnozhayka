import { NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { isUuid } from '@/lib/utils'

interface RouteContext {
  params: Promise<{ childId: string }>
}

export async function GET(request: Request, { params }: RouteContext) {
  try {
    const { childId } = await params

    // Не-UUID идентификатор не может быть id ребёнка в PostgreSQL.
    if (!isUuid(childId)) {
      return NextResponse.json([])
    }

    const progress = await prisma.progress.findMany({
      where: { childId },
      orderBy: { multiplier: 'asc' }
    })

    return NextResponse.json(progress)
  } catch (error) {
    console.error('Error fetching progress:', error)
    return NextResponse.json({ error: 'Failed to fetch progress' }, { status: 500 })
  }
}
