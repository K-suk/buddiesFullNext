import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Coffee, Dumbbell, Wine } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">UC</span>
              </div>
              <h1 className="text-xl font-semibold text-foreground">UBC Connect</h1>
            </div>
            <Link href="/auth/sign-in">
              <Button variant="outline">Sign In</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4 text-balance">Connect with Fellow UBC Students</h2>
          <p className="text-xl text-muted-foreground mb-8 text-pretty max-w-2xl mx-auto">
            Find study buddies, workout partners, and friends for coffee or drinks. Safe, verified connections within
            the UBC community.
          </p>
          <Link href="/auth/sign-in">
            <Button size="lg" className="text-lg px-8">
              Get Started with @ubc.ca Email
            </Button>
          </Link>
        </div>

        {/* Categories */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                <Coffee className="w-8 h-8 text-accent" />
              </div>
              <CardTitle className="text-xl">Coffee Chats</CardTitle>
              <CardDescription>Meet for casual conversations over coffee on campus or nearby cafes</CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Wine className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-xl">Social Drinks</CardTitle>
              <CardDescription>Connect over drinks and build friendships in a relaxed setting</CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
                <Dumbbell className="w-8 h-8 text-destructive" />
              </div>
              <CardTitle className="text-xl">Gym Partners</CardTitle>
              <CardDescription>Find workout buddies and stay motivated together at the gym</CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Safety Features */}
        <div className="bg-card rounded-xl p-8 border">
          <h3 className="text-2xl font-semibold text-center mb-6">Safe & Secure</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex gap-4">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-medium mb-1">UBC Email Verification</h4>
                <p className="text-sm text-muted-foreground">Only verified @ubc.ca email addresses can join</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-medium mb-1">Message Limits</h4>
                <p className="text-sm text-muted-foreground">Structured conversations with built-in safety measures</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-medium mb-1">Report System</h4>
                <p className="text-sm text-muted-foreground">Easy reporting and moderation tools</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-medium mb-1">Privacy First</h4>
                <p className="text-sm text-muted-foreground">Your data stays secure and private</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card/50 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>© 2024 UBC Connect. Made for the UBC community.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
