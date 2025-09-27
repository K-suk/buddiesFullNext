import { type NextRequest, NextResponse } from "next/server"

// Simple in-memory rate limiting (in production, use Redis)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

export async function POST(request: NextRequest) {
  try {
    const { action, userId } = await request.json()

    if (!userId || !action) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const key = `${userId}:${action}`
    const now = Date.now()
    const windowMs = 60 * 1000 // 1 minute window

    // Define rate limits per action
    const limits: Record<string, number> = {
      "join-queue": 10, // 10 queue joins per minute
      "send-message": 20, // 20 messages per minute
      "report-user": 5, // 5 reports per minute
      "magic-link": 3, // 3 magic link requests per minute
    }

    const limit = limits[action] || 10

    const current = rateLimitMap.get(key)

    if (!current || now > current.resetTime) {
      // Reset or initialize
      rateLimitMap.set(key, { count: 1, resetTime: now + windowMs })
      return NextResponse.json({ allowed: true, remaining: limit - 1 })
    }

    if (current.count >= limit) {
      return NextResponse.json(
        {
          allowed: false,
          error: "Rate limit exceeded",
          resetTime: current.resetTime,
        },
        { status: 429 },
      )
    }

    // Increment count
    current.count++
    rateLimitMap.set(key, current)

    return NextResponse.json({ allowed: true, remaining: limit - current.count })
  } catch (error) {
    console.error("Rate limit error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
