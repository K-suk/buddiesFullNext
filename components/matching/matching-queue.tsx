"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Coffee, Dumbbell, Wine, Users, Clock, Loader2 } from "lucide-react"
import { ConversationStarters } from "./conversation-starters"

type Category = "coffee" | "drinking" | "gym"

interface MatchingQueueProps {
  category: Category
  onLeaveQueue: () => void
}

const categoryConfig = {
  coffee: {
    title: "Coffee Chats",
    icon: <Coffee className="w-6 h-6" />,
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  drinking: {
    title: "Social Drinks",
    icon: <Wine className="w-6 h-6" />,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  gym: {
    title: "Gym Partners",
    icon: <Dumbbell className="w-6 h-6" />,
    color: "text-destructive",
    bgColor: "bg-destructive/10",
  },
}

export function MatchingQueue({ category, onLeaveQueue }: MatchingQueueProps) {
  const [queuePosition, setQueuePosition] = useState(5)
  const [estimatedWait, setEstimatedWait] = useState(120) // seconds
  const [isMatching, setIsMatching] = useState(false)
  const [matchFound, setMatchFound] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const config = categoryConfig[category]

  useEffect(() => {
    // Simulate queue updates
    const interval = setInterval(() => {
      if (!isMatching && !matchFound) {
        setQueuePosition((prev) => Math.max(1, prev - 1))
        setEstimatedWait((prev) => Math.max(10, prev - 15))

        // Simulate finding a match
        if (queuePosition <= 2 && Math.random() > 0.7) {
          setIsMatching(true)
          setTimeout(() => {
            setMatchFound(true)
          }, 3000)
        }
      }
    }, 2000)

    return () => clearInterval(interval)
  }, [queuePosition, isMatching, matchFound])

  const handleLeaveQueue = async () => {
    try {
      setError(null)
      const response = await fetch("/api/matching/leave-queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category }),
      })

      if (!response.ok) {
        throw new Error("Failed to leave queue")
      }

      onLeaveQueue()
    } catch (error) {
      console.error("Error leaving queue:", error)
      setError("Failed to leave queue. Please try again.")
    }
  }

  if (matchFound) {
    return (
      <div className="max-w-2xl mx-auto">
        <div role="status" aria-live="polite" className="sr-only">
          Match found! You have been matched with a fellow UBC student.
        </div>
        <Card>
          <CardHeader>
            <div className={`mx-auto w-16 h-16 ${config.bgColor} rounded-full flex items-center justify-center mb-4`}>
              <div className={config.color} aria-hidden="true">
                {config.icon}
              </div>
            </div>
            <CardTitle className="text-2xl text-green-600">Match Found!</CardTitle>
            <CardDescription>You've been matched with a fellow UBC student</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted rounded-lg p-4">
              <h3 className="font-medium mb-2">Your Match</h3>
              <div className="flex items-center justify-center gap-4">
                <div className="text-center">
                  <div
                    className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mb-2"
                    aria-hidden="true"
                  >
                    <span className="text-primary-foreground font-medium">AS</span>
                  </div>
                  <p className="text-sm font-medium">Alex S.</p>
                  <p className="text-xs text-muted-foreground">3rd Year, Engineering</p>
                </div>
              </div>
            </div>

            <ConversationStarters category={category} />

            <Button className="w-full" size="lg" aria-label="Start chatting with your match">
              Start Chatting
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div role="status" aria-live="polite" className="sr-only">
        {isMatching
          ? "Finding your match, please wait"
          : `You are position ${queuePosition} in the queue with approximately ${Math.ceil(estimatedWait / 60)} minutes remaining`}
      </div>

      <Card>
        <CardHeader className="text-center">
          <div className={`mx-auto w-16 h-16 ${config.bgColor} rounded-full flex items-center justify-center mb-4`}>
            <div className={config.color} aria-hidden="true">
              {config.icon}
            </div>
          </div>
          <CardTitle className="text-2xl">
            {isMatching ? "Finding Your Match..." : `Waiting for ${config.title}`}
          </CardTitle>
          <CardDescription>
            {isMatching
              ? "We're connecting you with someone perfect!"
              : "You're in the queue and will be matched with the next available person"}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4" role="alert">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {isMatching ? (
            <div className="text-center py-8">
              <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" aria-hidden="true" />
              <p className="text-lg font-medium">Matching in progress...</p>
              <p className="text-sm text-muted-foreground">This usually takes just a few seconds</p>
            </div>
          ) : (
            <>
              {/* Queue Status */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" aria-hidden="true" />
                    <span>Position in queue: #{queuePosition}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                    <span>~{Math.ceil(estimatedWait / 60)} min wait</span>
                  </div>
                </div>

                <Progress
                  value={Math.max(10, 100 - queuePosition * 20)}
                  className="h-2"
                  aria-label={`Queue progress: ${Math.max(10, 100 - queuePosition * 20)}% complete`}
                />
              </div>

              {/* Queue Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">12</div>
                  <div className="text-sm text-muted-foreground">People in queue</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-green-600">8</div>
                  <div className="text-sm text-muted-foreground">Matches today</div>
                </div>
              </div>

              {/* Tips */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">While you wait...</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Make sure your profile is complete</li>
                  <li>• Think about what you'd like to talk about</li>
                  <li>• Check out the conversation starters below</li>
                </ul>
              </div>

              <ConversationStarters category={category} />
            </>
          )}

          {/* Leave Queue Button */}
          <Button
            variant="outline"
            className="w-full bg-transparent focus:ring-2 focus:ring-ubc-blue focus:ring-offset-2"
            onClick={handleLeaveQueue}
            aria-label="Leave the matching queue"
          >
            Leave Queue
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
