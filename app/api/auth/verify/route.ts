import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { SignJWT } from "jose"

// Mock database operations - replace with actual Supabase calls
async function verifyMagicLinkToken(token: string) {
  // This would query Supabase to verify the token and get user info
  console.log("[v0] Verifying token:", token)

  // Mock user data - replace with actual database query
  return {
    id: "user-123",
    email: "student@ubc.ca",
    emailVerified: true,
    hasProfile: false,
  }
}

async function createSession(userId: string) {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback-secret")

  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret)

  return token
}

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()

    if (!token) {
      return NextResponse.json({ error: "Token is required" }, { status: 400 })
    }

    // Verify token and get user
    const user = await verifyMagicLinkToken(token)

    if (!user) {
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 400 })
    }

    // Create session
    const sessionToken = await createSession(user.id)

    // Set session cookie
    const cookieStore = await cookies()
    cookieStore.set("session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    })

    return NextResponse.json({
      message: "Successfully authenticated",
      needsProfile: !user.hasProfile,
    })
  } catch (error) {
    console.error("[v0] Verification error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
