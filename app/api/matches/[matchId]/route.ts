import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserIdOrThrow } from "@/lib/auth-helpers"

interface RouteParams {
  params: { matchId: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { matchId } = params
    const userId = await getUserIdOrThrow()

    const match = await prisma.match.findFirst({
      where: {
        id: matchId,
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
      include: {
        user1: {
          select: {
            id: true,
            profile: true,
          },
        },
        user2: {
          select: {
            id: true,
            profile: true,
          },
        },
        messages: {
          select: {
            id: true,
            senderId: true,
          },
        },
      },
    })

    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 })
    }

    const partner =
      match.user1Id === userId
        ? { id: match.user2.id, profile: match.user2.profile }
        : { id: match.user1.id, profile: match.user1.profile }

    const { mine, theirs } = match.messages.reduce(
      (acc, message) => {
        if (message.senderId === userId) {
          acc.mine += 1
        } else {
          acc.theirs += 1
        }
        return acc
      },
      { mine: 0, theirs: 0 },
    )

    return NextResponse.json({
      match: {
        id: match.id,
        category: match.category,
        partner: {
          id: partner.id,
          displayName: partner.profile?.displayName || "UBC Student",
          yearOfStudy: partner.profile?.yearOfStudy || 1,
          faculty: partner.profile?.faculty || "Unknown",
        },
        conversationStarters: match.conversationStarters,
        messageCount: {
          mine,
          theirs,
        },
        status: match.status as "active" | "completed",
      },
    })
  } catch (error) {
    console.error("[v0] Get match error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
