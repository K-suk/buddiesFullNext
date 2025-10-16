import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { SignJWT } from "jose"
import { createHash } from "crypto"
import { prisma } from "@/lib/prisma"

async function createSession(userId: string) {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback-secret")

  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret)

  return token
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

async function verifyMagicLinkToken(rawToken: string) {
  const hashedToken = hashToken(rawToken)

  const verificationToken = await prisma.verificationToken.findUnique({
    where: { token: hashedToken },
  })

  if (!verificationToken) {
    return null
  }

  if (verificationToken.expires < new Date()) {
    await prisma.verificationToken.delete({ where: { token: hashedToken } })
    return null
  }

  const user = await prisma.user.upsert({
    where: { email: verificationToken.identifier },
    update: {
      emailVerified: new Date(),
      lastLogin: new Date(),
    },
    create: {
      email: verificationToken.identifier,
      emailVerified: new Date(),
      lastLogin: new Date(),
    },
  })

  await prisma.verificationToken.delete({ where: { token: hashedToken } })

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    select: {
      profileComplete: true,
    },
  })

  return {
    id: user.id,
    email: user.email,
    hasProfile: profile?.profileComplete ?? false,
  }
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
