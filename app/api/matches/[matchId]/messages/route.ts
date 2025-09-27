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

async function getMessages(matchId: string, userId: string) {
  // This would query the messages table in Supabase
  console.log("[v0] Fetching messages for match:", matchId, "user:", userId)

  // Mock data - replace with actual Supabase query
  return {
    messages: [
      {
        id: "msg-1",
        content: "Hey! Nice to meet you through UBC Connect!",
        senderId: "user-2",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        messageNumber: 1,
      },
      {
        id: "msg-2",
        content: "Hi! Great to meet you too. I saw you're in Applied Science - what's your major?",
        senderId: userId,
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 + 5 * 60 * 1000).toISOString(),
        messageNumber: 1,
      },
      {
        id: "msg-3",
        content: "I'm in Computer Engineering! What about you?",
        senderId: "user-2",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 + 10 * 60 * 1000).toISOString(),
        messageNumber: 2,
      },
    ],
    messageCount: {
      mine: 1,
      theirs: 2,
    },
  }
}

async function createMessage(matchId: string, userId: string, content: string) {
  // This would insert into the messages table in Supabase
  console.log("[v0] Creating message for match:", matchId, "user:", userId, "content:", content)

  // Check message limits and create message
  const messageNumber = 2 // This would be calculated from existing messages

  return {
    id: `msg-${Date.now()}`,
    content,
    senderId: userId,
    timestamp: new Date().toISOString(),
    messageNumber,
  }
}

interface RouteParams {
  params: Promise<{ matchId: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { matchId } = await params
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("session")?.value

    if (!sessionToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const userId = await getUserFromSession(sessionToken)
    if (!userId) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 })
    }

    const data = await getMessages(matchId, userId)

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Get messages error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { matchId } = await params
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("session")?.value

    if (!sessionToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const userId = await getUserFromSession(sessionToken)
    if (!userId) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 })
    }

    const { content } = await request.json()

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: "Message content is required" }, { status: 400 })
    }

    if (content.length > 500) {
      return NextResponse.json({ error: "Message too long (max 500 characters)" }, { status: 400 })
    }

    // Check if user has reached message limit (this would be a proper database query)
    const currentMessageCount = 3 // This would be fetched from database
    if (currentMessageCount >= 10) {
      return NextResponse.json({ error: "Message limit reached (10 messages per match)" }, { status: 429 })
    }

    const message = await createMessage(matchId, userId, content.trim())

    return NextResponse.json({
      message,
    })
  } catch (error) {
    console.error("[v0] Create message error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
