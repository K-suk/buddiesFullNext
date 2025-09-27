import { MatchesList } from "@/components/chat/matches-list"
import { AppHeader } from "@/components/layout/app-header"

export default function MatchesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <AppHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">My Matches</h1>
            <p className="text-muted-foreground">Continue conversations with your matched UBC students</p>
          </div>
          <MatchesList />
        </div>
      </main>
    </div>
  )
}
