import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth-helpers"

function isAdminEmail(email?: string | null) {
  if (!email) return false

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean)

  if (adminEmails.length === 0) {
    return process.env.NODE_ENV !== "production"
  }

  return adminEmails.includes(email.toLowerCase())
}

interface RouteParams {
  params: { reportId: string }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { reportId } = params

    if (!reportId) {
      return NextResponse.json({ error: "Report ID is required" }, { status: 400 })
    }

    const sessionUser = await getCurrentUser()

    if (!sessionUser?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    if (!isAdminEmail(sessionUser.email)) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const { action, resolution } = await request.json()

    if (!["dismiss", "warn", "ban"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    const updatedReport = await prisma.report.update({
      where: { id: reportId },
      data: {
        status: "resolved",
        reviewedAt: new Date(),
        reviewedBy: sessionUser.id,
        resolution: resolution?.trim() || null,
      },
    })

    return NextResponse.json({
      message: "Report resolved successfully",
      result: {
        success: true,
        reportId: updatedReport.id,
        action,
        resolvedAt: updatedReport.reviewedAt?.toISOString(),
        resolution: updatedReport.resolution ?? undefined,
      },
    })
  } catch (error) {
    console.error("[v0] Resolve report error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
