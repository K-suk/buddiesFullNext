import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserIdOrThrow } from "@/lib/auth-helpers"

const MAX_MESSAGES_PER_USER = 10

interface RouteParams {
  params: { matchId: string }
}

async function assertParticipant(matchId: string, userId: string) {
  const match = await prisma.match.findFirst({
    where: {
      id: matchId,
      OR: [{ user1Id: userId }, { user2Id: userId }],
    },
    select: {
      id: true,
      user1Id: true,
      user2Id: true,
    },
  })

  if (!match) {
    throw new Error("MatchNotFound")
  }

  return match
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { matchId } = params
    const userId = await getUserIdOrThrow()

    await assertParticipant(matchId, userId)

    const messages = await prisma.message.findMany({
      where: { matchId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        content: true,
        senderId: true,
        createdAt: true,
        messageNumber: true,
      },
    })

    const counts = messages.reduce(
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
      messages: messages.map((message) => ({
        id: message.id,
        content: message.content,
        senderId: message.senderId,
        timestamp: message.createdAt.toISOString(),
        messageNumber: message.messageNumber,
      })),
      messageCount: counts,
    })
  } catch (error) {
    if (error instanceof Error && error.message === "MatchNotFound") {
      return NextResponse.json({ error: "Match not found" }, { status: 404 })
    }

    console.error("[v0] Get messages error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { matchId } = params
    const userId = await getUserIdOrThrow()

    await assertParticipant(matchId, userId)

    const { content } = await request.json()

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: "Message content is required" }, { status: 400 })
    }

    if (content.length > 500) {
      return NextResponse.json({ error: "Message too long (max 500 characters)" }, { status: 400 })
    }

    const currentMessageCount = await prisma.message.count({
      where: { matchId, senderId: userId },
    })

    if (currentMessageCount >= MAX_MESSAGES_PER_USER) {
      return NextResponse.json({ error: "Message limit reached (10 messages per match)" }, { status: 429 })
    }

    const totalMessages = await prisma.message.count({
      where: { matchId },
    })

    const message = await prisma.message.create({
      data: {
        matchId,
        senderId: userId,
        content: content.trim(),
        messageNumber: totalMessages + 1,
      },
      select: {
        id: true,
        content: true,
        senderId: true,
        createdAt: true,
        messageNumber: true,
      },
    })

    return NextResponse.json({
      message: {
        id: message.id,
        content: message.content,
        senderId: message.senderId,
        timestamp: message.createdAt.toISOString(),
        messageNumber: message.messageNumber,
      },
    })
  } catch (error) {
    if (error instanceof Error && error.message === "MatchNotFound") {
      return NextResponse.json({ error: "Match not found" }, { status: 404 })
    }

    console.error("[v0] Create message error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
