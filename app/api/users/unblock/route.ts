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

async function unblockUser(blockerId: string, blockedId: string) {
  // This would delete from the blocks table in Supabase
  console.log("[v0] Unblocking user:", { blockerId, blockedId })

  // Create audit log entry
  await createAuditLog(blockerId, "user_unblocked", {
    unblockedUserId: blockedId,
  })

  return true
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

    const { userId: unblockedUserId } = await request.json()

    if (!unblockedUserId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    // Unblock the user
    await unblockUser(userId, unblockedUserId)

    return NextResponse.json({
      message: "User unblocked successfully",
    })
  } catch (error) {
    console.error("[v0] Unblock user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
