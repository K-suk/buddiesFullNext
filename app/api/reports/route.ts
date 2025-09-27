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

async function createReport(
  reporterId: string,
  reportedUserId: string,
  matchId: string,
  reason: string,
  description?: string,
) {
  // This would insert into the reports table in Supabase
  console.log("[v0] Creating report:", {
    reporterId,
    reportedUserId,
    matchId,
    reason,
    description,
  })

  // Check for duplicate reports
  const existingReport = false // This would be a database query
  if (existingReport) {
    throw new Error("You have already reported this user")
  }

  // Create audit log entry
  await createAuditLog(reporterId, "report_created", {
    reportedUserId,
    matchId,
    reason,
  })

  return {
    id: `report-${Date.now()}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  }
}

async function createAuditLog(userId: string, action: string, details: any) {
  // This would insert into the audit_logs table
  console.log("[v0] Creating audit log:", { userId, action, details })
}

const validReasons = ["inappropriate_messages", "spam", "fake_profile", "no_show", "safety_concern", "other"]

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

    const { matchId, reportedUserId, reason, description } = await request.json()

    // Validate input
    if (!matchId || !reportedUserId || !reason) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (!validReasons.includes(reason)) {
      return NextResponse.json({ error: "Invalid report reason" }, { status: 400 })
    }

    if (userId === reportedUserId) {
      return NextResponse.json({ error: "Cannot report yourself" }, { status: 400 })
    }

    if (description && description.length > 500) {
      return NextResponse.json({ error: "Description too long (max 500 characters)" }, { status: 400 })
    }

    // Create the report
    const report = await createReport(userId, reportedUserId, matchId, reason, description)

    return NextResponse.json({
      message: "Report submitted successfully",
      reportId: report.id,
    })
  } catch (error) {
    console.error("[v0] Create report error:", error)

    if (error instanceof Error && error.message === "You have already reported this user") {
      return NextResponse.json({ error: error.message }, { status: 409 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
