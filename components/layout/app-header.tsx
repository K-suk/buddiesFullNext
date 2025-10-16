"use client"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { User, MessageCircle, Shield, HelpCircle } from "lucide-react"
import Link from "next/link"
import { signOut } from "next-auth/react"

export function AppHeader() {
  const handleSignOut = async () => {
    try {
      await signOut({ callbackUrl: "/" })
    } catch (error) {
      console.error("Sign out error:", error)
    }
  }

  return (
    <header className="border-b bg-card/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/app" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">UC</span>
            </div>
            <h1 className="text-xl font-semibold text-foreground">UBC Connect</h1>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/app/matches">
              <Button variant="ghost" size="sm">
                <MessageCircle className="w-4 h-4 mr-2" />
                My Matches
              </Button>
            </Link>

            <Link href="/app/safety">
              <Button variant="ghost" size="sm">
                <Shield className="w-4 h-4 mr-2" />
                Safety
              </Button>
            </Link>

            <Link href="/app/help">
              <Button variant="ghost" size="sm">
                <HelpCircle className="w-4 h-4 mr-2" />
                Help
              </Button>
            </Link>

            <Button
              variant="ghost"
              className="relative h-8 w-8 rounded-full"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
