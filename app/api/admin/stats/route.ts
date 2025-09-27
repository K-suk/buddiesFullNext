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

async function getAdminStats() {
  // This would query various tables in Supabase for statistics
  console.log("[v0] Fetching admin statistics")

  // Mock data - replace with actual database queries
  return {
    totalUsers: 1247,
    activeUsers: 892,
    totalMatches: 3456,
    pendingReports: 3,
    resolvedReports: 12,
    totalMessages: 8934,
    dailySignups: 23,
    matchSuccessRate: 78,
  }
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

    const stats = await getAdminStats()

    return NextResponse.json({
      stats,
    })
  } catch (error) {
    console.error("[v0] Admin stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
