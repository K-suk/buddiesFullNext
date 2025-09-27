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

async function createUserProfile(userId: string, profileData: any) {
  // This would be a Supabase query to create the user profile
  console.log("[v0] Creating profile for user:", userId, "with data:", profileData)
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

    const profileData = await request.json()

    // Validate required fields
    if (!profileData.displayName || !profileData.yearOfStudy || !profileData.faculty) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Create profile
    await createUserProfile(userId, profileData)

    return NextResponse.json({
      message: "Profile created successfully",
    })
  } catch (error) {
    console.error("[v0] Profile setup error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
