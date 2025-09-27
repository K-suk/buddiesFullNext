"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Coffee, Dumbbell, Wine, MessageCircle, Clock } from "lucide-react"
import Link from "next/link"

interface Match {
  id: string
  category: "coffee" | "drinking" | "gym"
  partner: {
    id: string
    displayName: string
    yearOfStudy: number
    faculty: string
  }
  lastMessage?: {
    content: string
    timestamp: string
    isFromMe: boolean
  }
  messageCount: {
    mine: number
    theirs: number
  }
  createdAt: string
  status: "active" | "completed"
}

const categoryConfig = {
  coffee: {
    title: "Coffee Chat",
    icon: <Coffee className="w-4 h-4" />,
    color: "bg-accent text-accent-foreground",
  },
  drinking: {
    title: "Social Drinks",
    icon: <Wine className="w-4 h-4" />,
    color: "bg-primary text-primary-foreground",
  },
  gym: {
    title: "Gym Partner",
    icon: <Dumbbell className="w-4 h-4" />,
    color: "bg-destructive text-destructive-foreground",
  },
}

export function MatchesList() {
  const [matches, setMatches] = useState<Match[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const response = await fetch("/api/matches")
        if (response.ok) {
          const data = await response.json()
          setMatches(data.matches)
        }
      } catch (error) {
        console.error("Error fetching matches:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchMatches()
  }, [])

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 1) {
      return "Just now"
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`
    } else {
      return `${Math.floor(diffInHours / 24)}d ago`
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  const getOrdinalSuffix = (num: number) => {
    const suffixes = ["th", "st", "nd", "rd"]
    const v = num % 100
    return suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-muted rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-1/3"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (matches.length === 0) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <CardTitle className="mb-2">No matches yet</CardTitle>
          <CardDescription className="mb-4">Join a queue to start meeting fellow UBC students!</CardDescription>
          <Link href="/app">
            <Button>Find Matches</Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {matches.map((match) => {
        const config = categoryConfig[match.category]
        const messagesRemaining = 10 - match.messageCount.mine

        return (
          <Card key={match.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {getInitials(match.partner.displayName)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{match.partner.displayName}</h3>
                      <Badge variant="secondary" className={`${config.color} text-xs`}>
                        {config.icon}
                        <span className="ml-1">{config.title}</span>
                      </Badge>
                    </div>

                    <p className="text-sm text-muted-foreground mb-2">
                      {match.partner.yearOfStudy}
                      {getOrdinalSuffix(match.partner.yearOfStudy)} Year • {match.partner.faculty}
                    </p>

                    {match.lastMessage ? (
                      <div className="flex items-center gap-2 text-sm">
                        <span className={match.lastMessage.isFromMe ? "text-muted-foreground" : "font-medium"}>
                          {match.lastMessage.isFromMe ? "You: " : ""}
                          {match.lastMessage.content.length > 50
                            ? `${match.lastMessage.content.substring(0, 50)}...`
                            : match.lastMessage.content}
                        </span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span suppressHydrationWarning>{formatTime(match.lastMessage.timestamp)}</span>
                        </span>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No messages yet</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="text-xs text-muted-foreground">
                    {messagesRemaining > 0 ? `${messagesRemaining} messages left` : "Limit reached"}
                  </div>

                  <Link href={`/app/chat/${match.id}`}>
                    <Button size="sm" disabled={messagesRemaining === 0 && match.messageCount.theirs >= 10}>
                      {messagesRemaining === 0 && match.messageCount.theirs >= 10 ? "Chat Complete" : "Continue Chat"}
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
