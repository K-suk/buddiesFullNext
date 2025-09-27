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

async function blockUser(blockerId: string, blockedId: string) {
  // This would insert into the blocks table in Supabase
  console.log("[v0] Blocking user:", { blockerId, blockedId })

  // Check if already blocked
  const existingBlock = false // This would be a database query
  if (existingBlock) {
    throw new Error("User is already blocked")
  }

  // Create the block
  const blockId = `block-${Date.now()}`

  // Create audit log entry
  await createAuditLog(blockerId, "user_blocked", {
    blockedUserId: blockedId,
  })

  return {
    id: blockId,
    createdAt: new Date().toISOString(),
  }
}

async function createAuditLog(userId: string, action: string, details: any) {
  // This would insert into the audit_logs table
  console.log("[v0] Creating audit log:", { userId, action, details })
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

    const { userId: blockedUserId } = await request.json()

    if (!blockedUserId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    if (userId === blockedUserId) {
      return NextResponse.json({ error: "Cannot block yourself" }, { status: 400 })
    }

    // Block the user
    const block = await blockUser(userId, blockedUserId)

    return NextResponse.json({
      message: "User blocked successfully",
      blockId: block.id,
    })
  } catch (error) {
    console.error("[v0] Block user error:", error)

    if (error instanceof Error && error.message === "User is already blocked") {
      return NextResponse.json({ error: error.message }, { status: 409 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
