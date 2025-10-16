import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserIdOrThrow } from "@/lib/auth-helpers"

const validReasons = ["inappropriate_messages", "spam", "fake_profile", "no_show", "safety_concern", "other"]

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdOrThrow()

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

    const match = await prisma.match.findFirst({
      where: {
        id: matchId,
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
    })

    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 })
    }

    const isPartner =
      (match.user1Id === userId && match.user2Id === reportedUserId) ||
      (match.user2Id === userId && match.user1Id === reportedUserId)

    if (!isPartner) {
      return NextResponse.json({ error: "Reported user is not part of this match" }, { status: 400 })
    }

    const existingReport = await prisma.report.findFirst({
      where: {
        reporterId: userId,
        reportedUserId,
        matchId,
        status: "pending",
      },
    })

    if (existingReport) {
      return NextResponse.json({ error: "You have already reported this user" }, { status: 409 })
    }

    const report = await prisma.report.create({
      data: {
        reporterId: userId,
        reportedUserId,
        matchId,
        reason,
        description,
      },
    })

    return NextResponse.json({
      message: "Report submitted successfully",
      reportId: report.id,
    })
  } catch (error) {
    console.error("[v0] Create report error:", error)

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
