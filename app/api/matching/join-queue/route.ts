import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { jwtVerify } from "jose"

async function getUserFromSession(sessionToken: string) {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback-secret")
    const { payload } = await jwtVerify(sessionToken, secret)
    return payload.userId as string
  } catch {
    return null
  }
}

async function checkDailyQuota(userId: string, category: string) {
  // This would check the daily_quotas table in Supabase
  console.log("[v0] Checking daily quota for user:", userId, "category:", category)
  return { canMatch: true, remaining: 2 }
}

async function addToQueue(userId: string, category: string) {
  // This would add the user to the queue_entries table
  console.log("[v0] Adding user to queue:", userId, "category:", category)
  return { queueId: "queue-123", position: 5 }
}

async function findMatch(userId: string, category: string) {
  // This would implement the FIFO matching logic
  console.log("[v0] Looking for match for user:", userId, "category:", category)

  // Simulate finding a match (in real implementation, this would be more complex)
  const hasMatch = Math.random() > 0.7
  if (hasMatch) {
    return {
      matchId: "match-456",
      partnerId: "user-789",
      partnerProfile: {
        displayName: "Alex S.",
        yearOfStudy: 3,
        faculty: "Applied Science",
      },
    }
  }
  return null
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("session")?.value

    if (!sessionToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const userId = await getUserFromSession(sessionToken)
    if (!userId) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 })
    }

    const { category } = await request.json()

    if (!["coffee", "drinking", "gym"].includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 })
    }

    // Check daily quota
    const quota = await checkDailyQuota(userId, category)
    if (!quota.canMatch) {
      return NextResponse.json({ error: "Daily limit reached for this category" }, { status: 429 })
    }

    // Try to find immediate match
    const match = await findMatch(userId, category)
    if (match) {
      return NextResponse.json({
        type: "match_found",
        match,
      })
    }

    // Add to queue
    const queueEntry = await addToQueue(userId, category)

    return NextResponse.json({
      type: "queued",
      queueEntry,
    })
  } catch (error) {
    console.error("[v0] Join queue error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
