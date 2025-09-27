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

async function isAdmin(userId: string) {
  // This would check if the user has admin privileges
  console.log("[v0] Checking admin status for user:", userId)
  return true // For demo purposes, assume user is admin
}

async function getReports() {
  // This would query the reports table in Supabase with joins to get user info
  console.log("[v0] Fetching reports for admin")

  // Mock data - replace with actual database queries
  return [
    {
      id: "report-1",
      reporter: {
        id: "user-1",
        displayName: "Sarah M.",
        email: "sarah.m@ubc.ca",
      },
      reportedUser: {
        id: "user-2",
        displayName: "John D.",
        email: "john.d@ubc.ca",
      },
      match: {
        id: "match-1",
        category: "coffee",
      },
      reason: "inappropriate_messages",
      description: "Sent inappropriate and offensive messages during our conversation.",
      status: "pending",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "report-2",
      reporter: {
        id: "user-3",
        displayName: "Alex K.",
        email: "alex.k@ubc.ca",
      },
      reportedUser: {
        id: "user-4",
        displayName: "Mike R.",
        email: "mike.r@ubc.ca",
      },
      match: {
        id: "match-2",
        category: "gym",
      },
      reason: "no_show",
      description: "Agreed to meet at the gym but never showed up and didn't respond to messages.",
      status: "pending",
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "report-3",
      reporter: {
        id: "user-5",
        displayName: "Emma L.",
        email: "emma.l@ubc.ca",
      },
      reportedUser: {
        id: "user-6",
        displayName: "Chris P.",
        email: "chris.p@ubc.ca",
      },
      match: {
        id: "match-3",
        category: "drinking",
      },
      reason: "safety_concern",
      description: "Made me feel uncomfortable with persistent requests to meet alone.",
      status: "resolved",
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      reviewedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      resolution: "User was warned and provided with community guidelines.",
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

    const adminStatus = await isAdmin(userId)
    if (!adminStatus) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const reports = await getReports()

    return NextResponse.json({
      reports,
    })
  } catch (error) {
    console.error("[v0] Get admin reports error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
