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
import { Alert, AlertDescription } from "@/components/ui/alert"
import { UserX, Loader2, Shield } from "lucide-react"

interface BlockUserDialogProps {
  userId: string
  userName: string
  onBlock?: () => void
  trigger?: React.ReactNode
}

export function BlockUserDialog({ userId, userName, onBlock, trigger }: BlockUserDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isBlocking, setIsBlocking] = useState(false)
  const [error, setError] = useState("")

  const handleBlock = async () => {
    setIsBlocking(true)
    setError("")

    try {
      const response = await fetch("/api/users/block", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })

      if (response.ok) {
        setIsOpen(false)
        onBlock?.()
      } else {
        const data = await response.json()
        setError(data.error || "Failed to block user")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsBlocking(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm">
            <UserX className="w-4 h-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserX className="w-5 h-5 text-destructive" />
            Block {userName}
          </DialogTitle>
          <DialogDescription>
            Blocking this user will prevent them from matching with you in the future and hide your profile from them.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              <strong>What happens when you block someone:</strong>
              <ul className="mt-2 text-sm space-y-1">
                <li>• They won't be able to match with you again</li>
                <li>• Your profile will be hidden from them</li>
                <li>• This action cannot be undone</li>
                <li>• Consider reporting them if they violated our guidelines</li>
              </ul>
            </AlertDescription>
          </Alert>

          {error && (
            <Alert>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)} disabled={isBlocking} className="flex-1">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleBlock} disabled={isBlocking} className="flex-1">
              {isBlocking ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Blocking...
                </>
              ) : (
                "Block User"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
