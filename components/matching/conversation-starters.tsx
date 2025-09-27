"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"

type Category = "coffee" | "drinking" | "gym"

interface ConversationStartersProps {
  category: Category
}

const conversationStarters = {
  coffee: [
    "What's your favorite study spot on campus?",
    "Have you tried the new coffee shop on Main Mall?",
    "What's the most interesting course you're taking this semester?",
    "Do you prefer studying alone or in groups?",
    "What's your go-to coffee order?",
    "Have you been to any good campus events lately?",
    "What's your favorite thing about UBC so far?",
    "Are you involved in any clubs or societies?",
    "What's your study routine like during finals?",
    "Have you explored much of Vancouver outside campus?",
    "What's the best advice you've gotten about university?",
    "Do you have any favorite professors?",
    "What's your major and what drew you to it?",
    "Have you done any co-ops or internships?",
    "What's your favorite season on campus?",
    "Do you live on campus or commute?",
    "What's the most challenging part of your program?",
    "Have you been to the Museum of Anthropology?",
    "What's your favorite campus tradition?",
    "Are you planning to do graduate studies?",
  ],
  drinking: [
    "What's your favorite spot for drinks in Vancouver?",
    "Have you been to any good campus pub nights?",
    "What's your drink of choice?",
    "Do you prefer casual bars or fancy cocktail places?",
    "Have you tried any local breweries?",
    "What's the best happy hour you've found near campus?",
    "Do you like trying new cocktails or stick to favorites?",
    "Have you been to any rooftop bars in the city?",
    "What's your favorite way to unwind after exams?",
    "Do you enjoy wine tastings or beer festivals?",
    "Have you explored Granville Street nightlife?",
    "What's your favorite drinking game?",
    "Do you prefer going out on weekends or weekdays?",
    "Have you been to any good karaoke bars?",
    "What's the most interesting drink you've ever tried?",
    "Do you like sports bars or quieter lounges?",
    "Have you been to any campus social events?",
    "What's your favorite way to celebrate after finals?",
    "Do you enjoy outdoor patios in the summer?",
    "Have you tried any signature Vancouver cocktails?",
  ],
  gym: [
    "What's your favorite workout routine?",
    "Do you prefer the ARC or Bird Coop for working out?",
    "What time do you usually hit the gym?",
    "Are you training for anything specific?",
    "What's your favorite type of exercise?",
    "Do you follow any fitness influencers or programs?",
    "Have you tried any of the fitness classes on campus?",
    "What's your go-to pre-workout snack?",
    "Do you prefer cardio or strength training?",
    "Have you done any outdoor activities around Vancouver?",
    "What's your fitness goal this semester?",
    "Do you track your workouts or just go with the flow?",
    "Have you tried rock climbing at the ARC?",
    "What's your favorite piece of gym equipment?",
    "Do you prefer working out alone or with others?",
    "Have you participated in any intramural sports?",
    "What's your post-workout recovery routine?",
    "Do you enjoy hiking any of the local trails?",
    "Have you tried any martial arts or group fitness?",
    "What motivates you to stay active?",
  ],
}

export function ConversationStarters({ category }: ConversationStartersProps) {
  const [currentStarters, setCurrentStarters] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  const getRandomStarters = () => {
    const starters = conversationStarters[category]
    const shuffled = [...starters].sort(() => 0.5 - Math.random())
    return shuffled.slice(0, 3)
  }

  useEffect(() => {
    setCurrentStarters(getRandomStarters())
    setMounted(true)
  }, [category])

  const refreshStarters = () => {
    setCurrentStarters(getRandomStarters())
  }

  if (!mounted) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Conversation Starters</CardTitle>
            <Button variant="ghost" size="sm" disabled>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3 bg-muted rounded-lg h-12 animate-pulse"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Conversation Starters</CardTitle>
          <Button variant="ghost" size="sm" onClick={refreshStarters}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {currentStarters.map((starter, index) => (
            <div key={index} className="p-3 bg-muted rounded-lg text-sm">
              "{starter}"
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
