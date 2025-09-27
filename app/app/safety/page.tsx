"use client"

import { Shield, Phone, AlertTriangle, Users, MessageCircle, Eye } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function SafetyPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Safety Center</h1>
        <p className="text-lg text-gray-600">
          Your safety is our top priority. Learn about our safety features and best practices for meeting new people.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-ubc-blue" />
              Safety Guidelines
            </CardTitle>
            <CardDescription>Essential tips for safe interactions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-ubc-blue rounded-full mt-2 flex-shrink-0" />
                <p className="text-sm">Meet in public places like the UBC Student Union Building or libraries</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-ubc-blue rounded-full mt-2 flex-shrink-0" />
                <p className="text-sm">Tell a friend about your plans and share your location</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-ubc-blue rounded-full mt-2 flex-shrink-0" />
                <p className="text-sm">Trust your instincts - if something feels wrong, leave</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-ubc-blue rounded-full mt-2 flex-shrink-0" />
                <p className="text-sm">Keep personal information private until you feel comfortable</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-orange-500" />
              Emergency Contacts
            </CardTitle>
            <CardDescription>Important numbers to keep handy</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="p-3 bg-red-50 rounded-lg">
                <p className="font-semibold text-red-800">Emergency: 911</p>
                <p className="text-sm text-red-600">For immediate danger</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="font-semibold text-blue-800">UBC Security: 604-822-2222</p>
                <p className="text-sm text-blue-600">24/7 campus security</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="font-semibold text-green-800">SafeWalk: 604-822-5355</p>
                <p className="text-sm text-green-600">Free escort service on campus</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Reporting & Blocking
            </CardTitle>
            <CardDescription>Tools to keep you safe</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              If someone makes you uncomfortable or violates our community guidelines:
            </p>
            <div className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                <MessageCircle className="h-4 w-4 mr-2" />
                Report inappropriate behavior
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                <Eye className="h-4 w-4 mr-2" />
                Block users instantly
              </Button>
            </div>
            <p className="text-xs text-gray-500">All reports are reviewed by our moderation team within 24 hours.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-500" />
              Community Guidelines
            </CardTitle>
            <CardDescription>Building a respectful community</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                <p className="text-sm">Be respectful and kind to all users</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                <p className="text-sm">No harassment, hate speech, or inappropriate content</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                <p className="text-sm">Respect boundaries and consent</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                <p className="text-sm">Use the platform for its intended purpose</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 p-6 bg-gradient-to-r from-ubc-blue/10 to-orange-500/10 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Need Help?</h3>
        <p className="text-gray-600 mb-4">Our support team is here to help with any safety concerns or questions.</p>
        <div className="flex gap-3">
          <Button asChild>
            <Link href="/app/help">Visit Help Center</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="mailto:safety@ubcconnect.ca">Contact Safety Team</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
