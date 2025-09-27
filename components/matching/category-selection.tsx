"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Coffee, Dumbbell, Wine, Clock, Users } from "lucide-react"
import { MatchingQueue } from "./matching-queue"

type Category = "coffee" | "drinking" | "gym"

interface CategoryInfo {
  id: Category
  title: string
  description: string
  icon: React.ReactNode
  color: string
  bgColor: string
}

const categories: CategoryInfo[] = [
  {
    id: "coffee",
    title: "Coffee Chats",
    description: "Meet for casual conversations over coffee on campus or nearby cafes",
    icon: <Coffee className="w-8 h-8" />,
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  {
    id: "drinking",
    title: "Social Drinks",
    description: "Connect over drinks and build friendships in a relaxed setting",
    icon: <Wine className="w-8 h-8" />,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    id: "gym",
    title: "Gym Partners",
    description: "Find workout buddies and stay motivated together at the gym",
    icon: <Dumbbell className="w-8 h-8" />,
    color: "text-destructive",
    bgColor: "bg-destructive/10",
  },
]

export function CategorySelection() {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [isInQueue, setIsInQueue] = useState(false)

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category)
    setIsInQueue(true)
  }

  const handleLeaveQueue = () => {
    setIsInQueue(false)
    setSelectedCategory(null)
  }

  if (isInQueue && selectedCategory) {
    return <MatchingQueue category={selectedCategory} onLeaveQueue={handleLeaveQueue} />
  }

  return (
    <div className="space-y-6">
      {/* Queue Status */}
      <div className="grid md:grid-cols-3 gap-4">
        {categories.map((category) => (
          <Card key={category.id} className="text-center">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-xs">
                  <Users className="w-3 h-3 mr-1" />
                  12 waiting
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Clock className="w-3 h-3 mr-1" />
                  ~2 min
                </Badge>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      {/* Category Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {categories.map((category) => (
          <Card key={category.id} className="hover:shadow-lg transition-all duration-200 hover:scale-105">
            <CardHeader className="text-center">
              <div
                className={`mx-auto w-16 h-16 ${category.bgColor} rounded-full flex items-center justify-center mb-4`}
              >
                <div className={category.color}>{category.icon}</div>
              </div>
              <CardTitle className="text-xl">{category.title}</CardTitle>
              <CardDescription className="text-sm">{category.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                onClick={() => handleCategorySelect(category.id)}
                variant={category.id === "coffee" ? "default" : category.id === "drinking" ? "default" : "destructive"}
              >
                Join Queue
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Daily Limits Info */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="text-center">
            <h3 className="font-medium mb-2">Today's Activity</h3>
            <div className="flex justify-center gap-6 text-sm text-muted-foreground">
              <span>Coffee: 1/3 matches</span>
              <span>Drinks: 0/2 matches</span>
              <span>Gym: 2/3 matches</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
