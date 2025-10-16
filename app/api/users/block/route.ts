import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserIdOrThrow } from "@/lib/auth-helpers"

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdOrThrow()

    const { userId: blockedUserId } = await request.json()

    if (!blockedUserId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    if (userId === blockedUserId) {
      return NextResponse.json({ error: "Cannot block yourself" }, { status: 400 })
    }

    const existingBlock = await prisma.userBlock.findFirst({
      where: {
        blockerId: userId,
        blockedId: blockedUserId,
      },
    })

    if (existingBlock) {
      return NextResponse.json({ error: "User is already blocked" }, { status: 409 })
    }

    const block = await prisma.userBlock.create({
      data: {
        blockerId: userId,
        blockedId: blockedUserId,
      },
    })

    return NextResponse.json({
      message: "User blocked successfully",
      blockId: block.id,
    })
  } catch (error) {
    console.error("[v0] Block user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
