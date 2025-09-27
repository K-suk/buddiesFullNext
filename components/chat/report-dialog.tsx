"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Flag, Loader2, Shield } from "lucide-react"

interface ReportDialogProps {
  matchId: string
  reportedUserId: string
  reportedUserName: string
  trigger?: React.ReactNode
}

const reportReasons = [
  {
    value: "inappropriate_messages",
    label: "Inappropriate Messages",
    description: "Sending offensive, sexual, or harassing content",
  },
  {
    value: "spam",
    label: "Spam or Repetitive Messages",
    description: "Sending repetitive or promotional content",
  },
  {
    value: "fake_profile",
    label: "Fake Profile",
    description: "Profile appears to be fake or misleading",
  },
  {
    value: "no_show",
    label: "No Show",
    description: "Agreed to meet but didn't show up without notice",
  },
  {
    value: "safety_concern",
    label: "Safety Concern",
    description: "Behavior that makes me feel unsafe",
  },
  {
    value: "other",
    label: "Other",
    description: "Something else that violates community guidelines",
  },
]

export function ReportDialog({ matchId, reportedUserId, reportedUserName, trigger }: ReportDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedReason, setSelectedReason] = useState("")
  const [description, setDescription] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedReason) {
      setError("Please select a reason for reporting")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          reportedUserId,
          reason: selectedReason,
          description: description.trim(),
        }),
      })

      if (response.ok) {
        setIsSubmitted(true)
        setTimeout(() => {
          setIsOpen(false)
          setIsSubmitted(false)
          setSelectedReason("")
          setDescription("")
        }, 2000)
      } else {
        const data = await response.json()
        setError(data.error || "Failed to submit report")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setIsOpen(false)
      setSelectedReason("")
      setDescription("")
      setError("")
      setIsSubmitted(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(true)}>
            <Flag className="w-4 h-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-destructive" />
            Report {reportedUserName}
          </DialogTitle>
          <DialogDescription>
            Help us keep UBC Connect safe by reporting inappropriate behavior. All reports are reviewed by our
            moderation team.
          </DialogDescription>
        </DialogHeader>

        {isSubmitted ? (
          <div className="text-center py-6">
            <Shield className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h3 className="font-semibold text-green-600 mb-2">Report Submitted</h3>
            <p className="text-sm text-muted-foreground">
              Thank you for helping keep our community safe. We'll review this report within 24 hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-3">
              <Label className="text-sm font-medium">Why are you reporting this user?</Label>
              <RadioGroup value={selectedReason} onValueChange={setSelectedReason}>
                {reportReasons.map((reason) => (
                  <div key={reason.value} className="flex items-start space-x-2">
                    <RadioGroupItem value={reason.value} id={reason.value} className="mt-1" />
                    <div className="grid gap-1.5 leading-none">
                      <Label
                        htmlFor={reason.value}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {reason.label}
                      </Label>
                      <p className="text-xs text-muted-foreground">{reason.description}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Additional Details (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Provide any additional context that might help our moderation team..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isSubmitting}
                rows={3}
                maxLength={500}
              />
              <div className="text-xs text-muted-foreground text-right">{description.length}/500</div>
            </div>

            {error && (
              <Alert>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isSubmitting}
                className="flex-1 bg-transparent"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || !selectedReason} className="flex-1">
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Report"
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
