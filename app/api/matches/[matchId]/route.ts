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

async function getMatch(matchId: string, userId: string) {
  // This would query the matches table in Supabase
  console.log("[v0] Fetching match:", matchId, "for user:", userId)

  // Mock data - replace with actual Supabase query
  return {
    id: matchId,
    category: "coffee",
    partner: {
      id: "user-2",
      displayName: "Alex S.",
      yearOfStudy: 3,
      faculty: "Applied Science",
    },
    conversationStarters: [
      "What's your favorite study spot on campus?",
      "Have you tried the new coffee shop on Main Mall?",
      "What's the most interesting course you're taking this semester?",
    ],
    messageCount: {
      mine: 3,
      theirs: 4,
    },
    status: "active",
  }
}

interface RouteParams {
  params: Promise<{ matchId: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { matchId } = await params
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("session")?.value

    if (!sessionToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const userId = await getUserFromSession(sessionToken)
    if (!userId) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 })
    }

    const match = await getMatch(matchId, userId)

    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 })
    }

    return NextResponse.json({
      match,
    })
  } catch (error) {
    console.error("[v0] Get match error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
