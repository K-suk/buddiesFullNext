import { type NextRequest, NextResponse } from "next/server"
import { randomBytes } from "crypto"

// Mock database operations - replace with actual Supabase calls
async function createMagicLink(email: string, token: string) {
  // This would be a Supabase query to update the user's magic link token
  console.log("[v0] Creating magic link for:", email, "with token:", token)
  return true
}

async function sendMagicLinkEmail(email: string, token: string) {
  // This would integrate with an email service
  const magicLink = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/verify?token=${token}`
  console.log("[v0] Magic link for", email, ":", magicLink)

  // In production, send actual email here
  return true
}

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    // Validate UBC email
    if (!email || !email.endsWith("@ubc.ca")) {
      return NextResponse.json({ error: "Please use a valid @ubc.ca email address" }, { status: 400 })
    }

    // Generate secure token
    const token = randomBytes(32).toString("hex")
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes

    // Store token in database
    await createMagicLink(email, token)

    // Send email
    await sendMagicLinkEmail(email, token)

    return NextResponse.json({
      message: "Magic link sent successfully",
    })
  } catch (error) {
    console.error("[v0] Magic link error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
