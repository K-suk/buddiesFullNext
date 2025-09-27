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

async function getUserMatches(userId: string) {
  // This would query the matches table in Supabase
  console.log("[v0] Fetching matches for user:", userId)

  // Mock data - replace with actual Supabase query
  return [
    {
      id: "match-1",
      category: "coffee",
      partner: {
        id: "user-2",
        displayName: "Alex S.",
        yearOfStudy: 3,
        faculty: "Applied Science",
      },
      lastMessage: {
        content: "Hey! Would you like to meet at the Starbucks in the SUB?",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        isFromMe: false,
      },
      messageCount: {
        mine: 3,
        theirs: 4,
      },
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      status: "active",
    },
    {
      id: "match-2",
      category: "gym",
      partner: {
        id: "user-3",
        displayName: "Jordan M.",
        yearOfStudy: 2,
        faculty: "Science",
      },
      lastMessage: {
        content: "Perfect! See you at the ARC tomorrow at 6pm",
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        isFromMe: true,
      },
      messageCount: {
        mine: 8,
        theirs: 7,
      },
      createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      status: "active",
    },
  ]
}

export async function GET(request: NextRequest) {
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

    const matches = await getUserMatches(userId)

    return NextResponse.json({
      matches,
    })
  } catch (error) {
    console.error("[v0] Get matches error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
