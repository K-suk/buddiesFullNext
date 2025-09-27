import { type NextRequest, NextResponse } from "next/server"
import { sendEmail, createMatchNotificationEmail, createReportResolvedEmail } from "@/lib/email"

export async function POST(request: NextRequest) {
  try {
    const { type, userId, email, data } = await request.json()

    if (!type || !userId || !email) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    let emailContent

    switch (type) {
      case "match_found":
        emailContent = createMatchNotificationEmail(data.userName, data.category)
        break
      case "report_resolved":
        emailContent = createReportResolvedEmail(data.userName, data.action)
        break
      default:
        return NextResponse.json({ error: "Invalid notification type" }, { status: 400 })
    }

    const result = await sendEmail({
      to: email,
      ...emailContent,
    })

    if (result.success) {
      return NextResponse.json({ success: true })
    } else {
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
    }
  } catch (error) {
    console.error("Notification error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
