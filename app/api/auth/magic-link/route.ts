import { type NextRequest, NextResponse } from "next/server"
import { randomBytes, createHash } from "crypto"
import { prisma } from "@/lib/prisma"

async function sendMagicLinkEmail(email: string, token: string) {
  // This would integrate with an email service
  const magicLink = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/verify?token=${token}`
  console.log("[v0] Magic link for", email, ":", magicLink)

  // In production, send actual email here
  return true
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

async function createMagicLink(email: string, token: string, expiresAt: Date) {
  const hashedToken = hashToken(token)

  await prisma.$transaction(async (tx) => {
    await tx.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
      },
    })

    await tx.verificationToken.deleteMany({
      where: { identifier: email },
    })

    await tx.verificationToken.create({
      data: {
        identifier: email,
        token: hashedToken,
        expires: expiresAt,
      },
    })
  })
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
    await createMagicLink(email, token, expiresAt)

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
