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

    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)

    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const [totalUsers, activeUsers, totalMatches, completedMatches, pendingReports, resolvedReports, totalMessages, dailySignups] =
      await Promise.all([
        prisma.user.count(),
        prisma.user.count({
          where: {
            lastLogin: {
              gte: sevenDaysAgo,
            },
          },
        }),
        prisma.match.count(),
        prisma.match.count({
          where: { status: "completed" },
        }),
        prisma.report.count({
          where: { status: "pending" },
        }),
        prisma.report.count({
          where: { status: "resolved" },
        }),
        prisma.message.count(),
        prisma.user.count({
          where: {
            createdAt: {
              gte: startOfToday,
            },
          },
        }),
      ])

    const matchSuccessRate =
      totalMatches === 0 ? 0 : Math.round((completedMatches / totalMatches) * 100)

    return NextResponse.json({
      stats: {
        totalUsers,
        activeUsers,
        totalMatches,
        pendingReports,
        resolvedReports,
        totalMessages,
        dailySignups,
        matchSuccessRate,
      },
    })
  } catch (error) {
    console.error("[v0] Admin stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
