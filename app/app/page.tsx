import { CategorySelection } from "@/components/matching/category-selection"
import { AppHeader } from "@/components/layout/app-header"

export default function AppPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <AppHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Find Your Match</h1>
            <p className="text-muted-foreground">Choose a category to connect with fellow UBC students</p>
          </div>
          <CategorySelection />
        </div>
      </main>
    </div>
  )
}
