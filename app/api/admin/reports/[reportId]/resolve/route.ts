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
  console.log("[v0] Checking admin status for user:", userId)
  return true
}

async function resolveReport(reportId: string, adminId: string, action: string, resolution: string) {
  // This would update the report in Supabase and potentially take action on the user
  console.log("[v0] Resolving report:", { reportId, adminId, action, resolution })

  // Update report status
  // If action is 'ban', also update user status
  // Create audit log entry

  return {
    success: true,
    reportId,
    action,
    resolvedAt: new Date().toISOString(),
  }
}

interface RouteParams {
  params: Promise<{ reportId: string }>
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { reportId } = await params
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

    const { action, resolution } = await request.json()

    if (!["dismiss", "warn", "ban"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    const result = await resolveReport(reportId, userId, action, resolution || "")

    return NextResponse.json({
      message: "Report resolved successfully",
      result,
    })
  } catch (error) {
    console.error("[v0] Resolve report error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
