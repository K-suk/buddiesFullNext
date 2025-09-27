"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Coffee, Dumbbell, Wine, Send, ArrowLeft, Clock, MessageCircle, MoreVertical, Flag, UserX } from "lucide-react"
import Link from "next/link"
import { ReportDialog } from "./report-dialog"
import { BlockUserDialog } from "./block-user-dialog"

interface Message {
  id: string
  content: string
  senderId: string
  timestamp: string
  messageNumber: number
}

interface Match {
  id: string
  category: "coffee" | "drinking" | "gym"
  partner: {
    id: string
    displayName: string
    yearOfStudy: number
    faculty: string
  }
  conversationStarters: string[]
  messageCount: {
    mine: number
    theirs: number
  }
  status: "active" | "completed"
}

interface ChatInterfaceProps {
  matchId: string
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

export function ChatInterface({ matchId }: ChatInterfaceProps) {
  const [match, setMatch] = useState<Match | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    const fetchMatchData = async () => {
      try {
        const [matchResponse, messagesResponse] = await Promise.all([
          fetch(`/api/matches/${matchId}`),
          fetch(`/api/matches/${matchId}/messages`),
        ])

        if (matchResponse.ok && messagesResponse.ok) {
          const matchData = await matchResponse.json()
          const messagesData = await messagesResponse.json()

          setMatch(matchData.match)
          setMessages(messagesData.messages)
        }
      } catch (error) {
        console.error("Error fetching chat data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchMatchData()
  }, [matchId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Poll for new messages every 3 seconds
  useEffect(() => {
    if (!match) return

    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/matches/${matchId}/messages`)
        if (response.ok) {
          const data = await response.json()
          setMessages(data.messages)

          // Update message counts
          const updatedMatch = { ...match }
          updatedMatch.messageCount = data.messageCount
          setMatch(updatedMatch)
        }
      } catch (error) {
        console.error("Error polling messages:", error)
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [matchId, match])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newMessage.trim() || !match || isSending) return

    if (match.messageCount.mine >= 10) {
      return
    }

    setIsSending(true)

    try {
      const response = await fetch(`/api/matches/${matchId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newMessage.trim() }),
      })

      if (response.ok) {
        const data = await response.json()
        setMessages((prev) => [...prev, data.message])
        setNewMessage("")

        // Update message count
        setMatch((prev) => {
          if (!prev) return prev
          return {
            ...prev,
            messageCount: {
              ...prev.messageCount,
              mine: prev.messageCount.mine + 1,
            },
          }
        })
      } else {
        const errorData = await response.json()
        console.error("Error sending message:", errorData.error)
      }
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setIsSending(false)
    }
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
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

  const handleUserBlocked = () => {
    // Redirect back to matches after blocking
    window.location.href = "/app/matches"
  }

  if (isLoading) {
    return (
      <Card className="h-[600px] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading chat...</p>
        </div>
      </Card>
    )
  }

  if (!match) {
    return (
      <Card className="h-[600px] flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Match not found</p>
          <Link href="/app/matches">
            <Button variant="outline">Back to Matches</Button>
          </Link>
        </div>
      </Card>
    )
  }

  const config = categoryConfig[match.category]
  const messagesRemaining = 10 - match.messageCount.mine
  const canSendMessage = messagesRemaining > 0 && match.status === "active"

  return (
    <div className="space-y-4">
      {/* Chat Header */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/app/matches">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </Link>

              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {getInitials(match.partner.displayName)}
                </AvatarFallback>
              </Avatar>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="font-semibold">{match.partner.displayName}</h2>
                  <Badge variant="secondary" className={`${config.color} text-xs`}>
                    {config.icon}
                    <span className="ml-1">{config.title}</span>
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {match.partner.yearOfStudy}
                  {getOrdinalSuffix(match.partner.yearOfStudy)} Year • {match.partner.faculty}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right text-sm">
                <div className="text-muted-foreground">Messages remaining</div>
                <div className="font-medium">{messagesRemaining}/10</div>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <ReportDialog
                    matchId={matchId}
                    reportedUserId={match.partner.id}
                    reportedUserName={match.partner.displayName}
                    trigger={
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <Flag className="w-4 h-4 mr-2" />
                        Report User
                      </DropdownMenuItem>
                    }
                  />
                  <DropdownMenuSeparator />
                  <BlockUserDialog
                    userId={match.partner.id}
                    userName={match.partner.displayName}
                    onBlock={handleUserBlocked}
                    trigger={
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <UserX className="w-4 h-4 mr-2" />
                        Block User
                      </DropdownMenuItem>
                    }
                  />
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Conversation Starters */}
      {messages.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <h3 className="font-medium mb-3">Conversation Starters</h3>
            <div className="space-y-2">
              {match.conversationStarters.map((starter, index) => (
                <div
                  key={index}
                  className="p-3 bg-muted rounded-lg text-sm cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => setNewMessage(starter)}
                >
                  "{starter}"
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Messages */}
      <Card className="h-[400px] flex flex-col">
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((message) => {
              const isFromMe = message.senderId !== match.partner.id

              return (
                <div key={message.id} className={`flex ${isFromMe ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[70%] ${isFromMe ? "order-2" : "order-1"}`}>
                    <div
                      className={`rounded-lg px-4 py-2 ${
                        isFromMe ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground border"
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                    </div>
                    <div
                      className={`flex items-center gap-1 mt-1 text-xs text-muted-foreground ${
                        isFromMe ? "justify-end" : "justify-start"
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      <span suppressHydrationWarning>{formatTime(message.timestamp)}</span>
                      <span>• #{message.messageNumber}</span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </CardContent>

        {/* Message Input */}
        <div className="border-t p-4">
          {!canSendMessage && (
            <Alert className="mb-4">
              <AlertDescription>
                {messagesRemaining === 0
                  ? "You've reached your 10 message limit for this match."
                  : "This conversation has ended."}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={canSendMessage ? "Type your message..." : "Message limit reached"}
              disabled={!canSendMessage || isSending}
              maxLength={500}
              className="flex-1"
            />
            <Button type="submit" disabled={!canSendMessage || !newMessage.trim() || isSending}>
              <Send className="w-4 h-4" />
            </Button>
          </form>

          <div className="text-xs text-muted-foreground mt-2">{newMessage.length}/500 characters</div>
        </div>
      </Card>
    </div>
  )
}
