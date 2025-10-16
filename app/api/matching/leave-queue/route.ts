import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { CategoryType } from "@prisma/client"
import { getUserIdOrThrow } from "@/lib/auth-helpers"

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdOrThrow()

    const { category } = await request.json()

    if (!category || !Object.values(CategoryType).includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 })
    }

    await prisma.queueEntry.deleteMany({
      where: {
        userId,
        category,
        status: "waiting",
      },
    })

    return NextResponse.json({
      message: "Successfully left queue",
    })
  } catch (error) {
    console.error("[v0] Leave queue error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
