import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserIdOrThrow } from "@/lib/auth-helpers"

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdOrThrow()

    const { userId: unblockedUserId } = await request.json()

    if (!unblockedUserId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    await prisma.userBlock.deleteMany({
      where: {
        blockerId: userId,
        blockedId: unblockedUserId,
      },
    })

    return NextResponse.json({
      message: "User unblocked successfully",
    })
  } catch (error) {
    console.error("[v0] Unblock user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
