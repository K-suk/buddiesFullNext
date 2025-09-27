import { ChatInterface } from "@/components/chat/chat-interface"
import { AppHeader } from "@/components/layout/app-header"

interface ChatPageProps {
  params: Promise<{ matchId: string }>
}

export default async function ChatPage({ params }: ChatPageProps) {
  const { matchId } = await params

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <AppHeader />
      <main className="container mx-auto px-4 py-4">
        <div className="max-w-4xl mx-auto">
          <ChatInterface matchId={matchId} />
        </div>
      </main>
    </div>
  )
}
