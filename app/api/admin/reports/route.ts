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

export async function GET(request: NextRequest) {
  try {
    const sessionUser = await getCurrentUser()

    if (!sessionUser?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    if (!isAdminEmail(sessionUser.email)) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const reports = await prisma.report.findMany({
      include: {
        reporter: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                displayName: true,
              },
            },
          },
        },
        reportedUser: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                displayName: true,
              },
            },
          },
        },
        match: {
          select: {
            id: true,
            category: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    const serializeUser = (user: {
      id: string
      email: string | null
      profile: { displayName: string } | null
    }) => ({
      id: user.id,
      email: user.email ?? "",
      displayName: user.profile?.displayName || user.email || "Unknown User",
    })

    return NextResponse.json({
      reports: reports.map((report) => ({
        id: report.id,
        reporter: serializeUser(report.reporter),
        reportedUser: serializeUser(report.reportedUser),
        match: report.match,
        reason: report.reason,
        description: report.description ?? undefined,
        status: report.status as "pending" | "reviewed" | "resolved",
        createdAt: report.createdAt.toISOString(),
        reviewedAt: report.reviewedAt?.toISOString(),
        reviewedBy: report.reviewedBy ?? undefined,
        resolution: report.resolution ?? undefined,
      })),
    })
  } catch (error) {
    console.error("[v0] Get admin reports error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
