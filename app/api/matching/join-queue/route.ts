import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserIdOrThrow } from "@/lib/auth-helpers"
import { CategoryType, Prisma } from "@prisma/client"

const DAILY_MATCH_LIMIT = Number(process.env.DAILY_MATCH_LIMIT ?? 3)

const conversationStartersByCategory: Record<CategoryType, string[]> = {
  coffee: [
    "What's your go-to spot for coffee on campus?",
    "How do you take your coffee?",
    "If we grabbed a coffee right now, where should we go?",
  ],
  drinking: [
    "Favorite place to hang out on a Friday night?",
    "If we were planning a night out, what would it look like?",
    "What's your favorite drink to order?",
  ],
  gym: [
    "What's your favorite workout at the ARC?",
    "Morning workouts or late-night sessions?",
    "Any tips to stay motivated during exams?",
  ],
}

const categoryFieldMap: Record<CategoryType, "coffeeMatches" | "drinkingMatches" | "gymMatches"> =
  {
    coffee: "coffeeMatches",
    drinking: "drinkingMatches",
    gym: "gymMatches",
  }

function normalizeDate(date = new Date()) {
  const normalized = new Date(date)
  normalized.setHours(0, 0, 0, 0)
  return normalized
}

async function checkDailyQuota(userId: string, category: CategoryType) {
  const today = normalizeDate()
  const quota = await prisma.dailyQuota.findUnique({
    where: {
      userId_date: {
        userId,
        date: today,
      },
    },
  })

  const field = categoryFieldMap[category]
  const currentCount = quota ? quota[field] : 0
  const remaining = Math.max(0, DAILY_MATCH_LIMIT - currentCount)

  return { canMatch: remaining > 0, remaining }
}

async function incrementDailyQuota(
  tx: Prisma.TransactionClient,
  userId: string,
  category: CategoryType,
) {
  const today = normalizeDate()
  const field = categoryFieldMap[category]

  const updateData: Prisma.DailyQuotaUpdateInput = {
    [field]: { increment: 1 },
  }

  const createData: Prisma.DailyQuotaUncheckedCreateInput = {
    userId,
    date: today,
    [field]: 1,
  }

  await tx.dailyQuota.upsert({
    where: {
      userId_date: {
        userId,
        date: today,
      },
    },
    update: updateData,
    create: createData,
  })
}

async function addToQueue(userId: string, category: CategoryType) {
  const existingEntry = await prisma.queueEntry.findFirst({
    where: {
      userId,
      category,
      status: "waiting",
    },
  })

  const queueEntry =
    existingEntry ??
    (await prisma.queueEntry.create({
      data: {
        userId,
        category,
        status: "waiting",
      },
    }))

  const position = await prisma.queueEntry.count({
    where: {
      category,
      status: "waiting",
      createdAt: {
        lte: queueEntry.createdAt,
      },
    },
  })

  return { queueId: queueEntry.id, position }
}

async function findMatch(userId: string, category: CategoryType) {
  const partnerEntry = await prisma.queueEntry.findFirst({
    where: {
      category,
      status: "waiting",
      userId: {
        not: userId,
      },
      expiresAt: {
        gt: new Date(),
      },
    },
    include: {
      user: {
        include: {
          profile: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  })

  if (!partnerEntry) {
    return null
  }

  const match = await prisma.$transaction(async (tx) => {
    await tx.queueEntry.update({
      where: { id: partnerEntry.id },
      data: {
        status: "matched",
        matchedAt: new Date(),
      },
    })

    const createdMatch = await tx.match.create({
      data: {
        user1Id: partnerEntry.userId,
        user2Id: userId,
        category,
        conversationStarters: conversationStartersByCategory[category],
      },
      include: {
        user1: {
          include: { profile: true },
        },
        user2: {
          include: { profile: true },
        },
      },
    })

    await incrementDailyQuota(tx, partnerEntry.userId, category)
    await incrementDailyQuota(tx, userId, category)

    return createdMatch
  })

  const partner =
    match.user1Id === userId
      ? { id: match.user2Id, profile: match.user2.profile }
      : { id: match.user1Id, profile: match.user1.profile }

  return {
    matchId: match.id,
    partnerId: partner.id,
    partnerProfile: {
      displayName: partner.profile?.displayName || "UBC Student",
      yearOfStudy: partner.profile?.yearOfStudy || 1,
      faculty: partner.profile?.faculty || "Undeclared",
    },
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdOrThrow()
    const { category } = await request.json()

    if (!category || !Object.values(CategoryType).includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 })
    }

    const categoryType = category as CategoryType

    const quota = await checkDailyQuota(userId, categoryType)
    if (!quota.canMatch) {
      return NextResponse.json({ error: "Daily limit reached for this category" }, { status: 429 })
    }

    const match = await findMatch(userId, categoryType)
    if (match) {
      return NextResponse.json({
        type: "match_found",
        match,
      })
    }

    const queueEntry = await addToQueue(userId, categoryType)

    return NextResponse.json({
      type: "queued",
      queueEntry,
    })
  } catch (error) {
    console.error("[v0] Join queue error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
