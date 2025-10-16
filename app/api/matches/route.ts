import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserIdOrThrow } from "@/lib/auth-helpers"

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserIdOrThrow()

    const matches = await prisma.match.findMany({
      where: {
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
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            content: true,
            createdAt: true,
            senderId: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    const matchIds = matches.map((match) => match.id)

    const messageCounts = matchIds.length
      ? await prisma.message.groupBy({
          by: ["matchId", "senderId"],
          where: {
            matchId: { in: matchIds },
          },
          _count: {
            _all: true,
          },
        })
      : []

    const formattedMatches = matches.map((match) => {
      const partner =
        match.user1Id === userId
          ? { id: match.user2.id, profile: match.user2.profile }
          : { id: match.user1.id, profile: match.user1.profile }

      const lastMessage = match.messages[0]
        ? {
            content: match.messages[0].content,
            timestamp: match.messages[0].createdAt.toISOString(),
            isFromMe: match.messages[0].senderId === userId,
          }
        : undefined

      const partnerCount = messageCounts.find(
        (count) => count.matchId === match.id && count.senderId === partner.id,
      )?._count._all

      const myCount = messageCounts.find(
        (count) => count.matchId === match.id && count.senderId === userId,
      )?._count._all

      return {
        id: match.id,
        category: match.category,
        partner: {
          id: partner.id,
          displayName: partner.profile?.displayName || "UBC Student",
          yearOfStudy: partner.profile?.yearOfStudy || 1,
          faculty: partner.profile?.faculty || "Unknown",
        },
        lastMessage,
        messageCount: {
          mine: myCount ?? 0,
          theirs: partnerCount ?? 0,
        },
        createdAt: match.createdAt.toISOString(),
        status: match.status as "active" | "completed",
      }
    })

    return NextResponse.json({
      matches: formattedMatches,
    })
  } catch (error) {
    console.error("[v0] Get matches error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
