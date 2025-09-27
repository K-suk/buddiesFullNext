"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronRight, MessageCircle, Shield, Users, Settings } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"

const faqData = [
  {
    category: "Getting Started",
    icon: Users,
    questions: [
      {
        q: "How do I create an account?",
        a: "You can sign up using your @ubc.ca email address. We'll send you a magic link to verify your email and complete registration.",
      },
      {
        q: "Why do I need a UBC email?",
        a: "We require UBC email addresses to ensure all users are current UBC students, creating a safe and trusted community.",
      },
      {
        q: "How do I set up my profile?",
        a: "After verifying your email, you'll be guided through profile setup where you can add your name, program, year, and interests.",
      },
    ],
  },
  {
    category: "Matching & Chat",
    icon: MessageCircle,
    questions: [
      {
        q: "How does matching work?",
        a: "Choose a category (Coffee, Drinking, or Gym), join the queue, and we'll match you with another student. Matches are made on a first-come, first-served basis.",
      },
      {
        q: "Why is there a message limit?",
        a: "Each user can send up to 10 messages per match to encourage meeting in person and prevent endless chatting.",
      },
      {
        q: "What are conversation starters?",
        a: "We provide 3 random conversation starters for each match to help break the ice and start meaningful conversations.",
      },
      {
        q: "Can I match with the same person again?",
        a: "No, once you've been matched with someone, you won't be matched again to ensure you meet new people.",
      },
    ],
  },
  {
    category: "Safety & Privacy",
    icon: Shield,
    questions: [
      {
        q: "How do I report someone?",
        a: 'In any chat, click the menu button and select "Report User". Choose the appropriate reason and our moderation team will review it within 24 hours.',
      },
      {
        q: "How do I block someone?",
        a: "You can block users from the chat interface or your settings page. Blocked users cannot match with you or send you messages.",
      },
      {
        q: "What information is shared with matches?",
        a: "Only your first name, program, and year are shared with matches. Your email and other personal details remain private.",
      },
      {
        q: "Is my data secure?",
        a: "Yes, we use industry-standard encryption and security practices. We never share your data with third parties.",
      },
    ],
  },
  {
    category: "Account & Settings",
    icon: Settings,
    questions: [
      {
        q: "How do I change my profile information?",
        a: "Go to Settings from the main menu to update your name, program, year, and other profile details.",
      },
      {
        q: "Can I delete my account?",
        a: "Yes, you can delete your account from the Settings page. This will permanently remove all your data.",
      },
      {
        q: "How do I sign out?",
        a: 'Click your profile icon in the top right corner and select "Sign Out".',
      },
    ],
  },
]

export default function HelpPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const filteredFAQ = faqData
    .map((category) => ({
      ...category,
      questions: category.questions.filter(
        (item) =>
          item.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.a.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    }))
    .filter((category) => category.questions.length > 0)

  if (!mounted) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Help Center</h1>
          <p className="text-lg text-gray-600 mb-6">Find answers to common questions about UBC Connect</p>
        </div>
        <div className="animate-pulse space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-muted rounded-lg"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Help Center</h1>
        <p className="text-lg text-gray-600 mb-6">Find answers to common questions about UBC Connect</p>

        <div className="relative">
          <Input
            placeholder="Search for help..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-4 pr-4 py-3 text-base"
          />
        </div>
      </div>

      <div className="space-y-6">
        {filteredFAQ.map((category) => (
          <Card key={category.category}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <category.icon className="h-5 w-5 text-ubc-blue" />
                {category.category}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {category.questions.map((item, index) => {
                  const itemId = `${category.category}-${index}`
                  const isExpanded = expandedItems.includes(itemId)

                  return (
                    <div key={index} className="border rounded-lg">
                      <button
                        onClick={() => toggleExpanded(itemId)}
                        className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                      >
                        <span className="font-medium text-gray-900">{item.q}</span>
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-gray-500" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-gray-500" />
                        )}
                      </button>
                      {isExpanded && (
                        <div className="px-4 pb-3 text-gray-600 border-t bg-gray-50">
                          <p className="pt-3">{item.a}</p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredFAQ.length === 0 && searchTerm && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No results found for "{searchTerm}"</p>
          <Button variant="outline" onClick={() => setSearchTerm("")}>
            Clear search
          </Button>
        </div>
      )}

      <div className="mt-12 p-6 bg-gradient-to-r from-ubc-blue/10 to-orange-500/10 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Still need help?</h3>
        <p className="text-gray-600 mb-4">Can't find what you're looking for? Our support team is here to help.</p>
        <div className="flex gap-3">
          <Button asChild>
            <Link href="mailto:support@ubcconnect.ca">Contact Support</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/app/safety">Safety Center</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
