// Email notification service
export interface EmailNotification {
  to: string
  subject: string
  html: string
  text: string
}

export async function sendEmail(notification: EmailNotification) {
  // In production, integrate with a service like Resend, SendGrid, or AWS SES
  console.log("Email notification:", notification)

  // For now, just log the email content
  // In production, replace with actual email service
  try {
    // Example with Resend (would need API key)
    // const response = await fetch('https://api.resend.com/emails', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     from: 'UBC Connect <noreply@ubcconnect.ca>',
    //     to: notification.to,
    //     subject: notification.subject,
    //     html: notification.html,
    //     text: notification.text,
    //   }),
    // })

    return { success: true }
  } catch (error) {
    console.error("Email send error:", error)
    return { success: false, error }
  }
}

export function createMatchNotificationEmail(userName: string, category: string) {
  return {
    subject: "You have a new match on UBC Connect!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #002145;">New Match Found! 🎉</h2>
        <p>Hi ${userName},</p>
        <p>Great news! We found you a match in the <strong>${category}</strong> category.</p>
        <p>Head over to UBC Connect to start chatting and plan your meetup!</p>
        <div style="margin: 20px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/app/matches" 
             style="background-color: #002145; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            View Your Matches
          </a>
        </div>
        <p style="color: #666; font-size: 14px;">
          Remember to meet in public places and follow our safety guidelines.
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px;">
          UBC Connect - Connecting UBC students safely<br>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/app/safety">Safety Center</a> | 
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/app/help">Help Center</a>
        </p>
      </div>
    `,
    text: `
      Hi ${userName},
      
      Great news! We found you a match in the ${category} category.
      
      Head over to UBC Connect to start chatting and plan your meetup!
      
      Visit: ${process.env.NEXT_PUBLIC_APP_URL}/app/matches
      
      Remember to meet in public places and follow our safety guidelines.
      
      UBC Connect - Connecting UBC students safely
    `,
  }
}

export function createReportResolvedEmail(userName: string, action: string) {
  return {
    subject: "Report Update - UBC Connect",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #002145;">Report Update</h2>
        <p>Hi ${userName},</p>
        <p>Thank you for reporting inappropriate behavior on UBC Connect.</p>
        <p>Our moderation team has reviewed your report and taken appropriate action: <strong>${action}</strong></p>
        <p>We take community safety seriously and appreciate your help in keeping UBC Connect a safe space for all students.</p>
        <div style="margin: 20px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/app/safety" 
             style="background-color: #002145; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Safety Center
          </a>
        </div>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px;">
          UBC Connect Safety Team<br>
          <a href="mailto:safety@ubcconnect.ca">safety@ubcconnect.ca</a>
        </p>
      </div>
    `,
    text: `
      Hi ${userName},
      
      Thank you for reporting inappropriate behavior on UBC Connect.
      
      Our moderation team has reviewed your report and taken appropriate action: ${action}
      
      We take community safety seriously and appreciate your help in keeping UBC Connect safe.
      
      UBC Connect Safety Team
      safety@ubcconnect.ca
    `,
  }
}
