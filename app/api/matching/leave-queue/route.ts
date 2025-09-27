import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { jwtVerify } from "jose"

async function getUserFromSession(sessionToken: string) {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback-secret")
    const { payload } = await jwtVerify(sessionToken, secret)
    return payload.userId as string
  } catch {
    return null
  }
}

async function removeFromQueue(userId: string, category: string) {
  // This would remove the user from the queue_entries table
  console.log("[v0] Removing user from queue:", userId, "category:", category)
  return true
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("session")?.value

    if (!sessionToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const userId = await getUserFromSession(sessionToken)
    if (!userId) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 })
    }

    const { category } = await request.json()

    await removeFromQueue(userId, category)

    return NextResponse.json({
      message: "Successfully left queue",
    })
  } catch (error) {
    console.error("[v0] Leave queue error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
