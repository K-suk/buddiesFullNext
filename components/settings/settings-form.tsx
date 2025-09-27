"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { UserX, Shield, Trash2 } from "lucide-react"

interface BlockedUser {
  id: string
  displayName: string
  blockedAt: string
}

export function SettingsForm() {
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([
    {
      id: "user-123",
      displayName: "John D.",
      blockedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
  ])

  const handleUnblock = async (userId: string) => {
    try {
      const response = await fetch("/api/users/unblock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })

      if (response.ok) {
        setBlockedUsers((prev) => prev.filter((user) => user.id !== userId))
      }
    } catch (error) {
      console.error("Error unblocking user:", error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      {/* Safety & Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Safety & Privacy
          </CardTitle>
          <CardDescription>Manage your safety settings and blocked users</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              <strong>Your safety is our priority.</strong> Use the report and block features if you encounter
              inappropriate behavior. All reports are reviewed within 24 hours.
            </AlertDescription>
          </Alert>

          <div>
            <h3 className="font-medium mb-3">Blocked Users ({blockedUsers.length})</h3>
            {blockedUsers.length === 0 ? (
              <p className="text-sm text-muted-foreground">You haven't blocked any users yet.</p>
            ) : (
              <div className="space-y-2">
                {blockedUsers.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <UserX className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{user.displayName}</p>
                        <p className="text-sm text-muted-foreground">Blocked on {formatDate(user.blockedAt)}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleUnblock(user.id)}>
                      Unblock
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Account Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trash2 className="w-5 h-5" />
            Account Actions
          </CardTitle>
          <CardDescription>Manage your account and data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-medium">Delete Account</h3>
            <p className="text-sm text-muted-foreground">
              Permanently delete your account and all associated data. This action cannot be undone.
            </p>
            <Button variant="destructive" size="sm">
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Community Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Community Guidelines</CardTitle>
          <CardDescription>Help us maintain a safe and welcoming environment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex gap-2">
              <Badge variant="secondary" className="text-xs">
                ✓
              </Badge>
              <span>Be respectful and kind to all community members</span>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary" className="text-xs">
                ✓
              </Badge>
              <span>Use your real name and accurate profile information</span>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary" className="text-xs">
                ✓
              </Badge>
              <span>Keep conversations appropriate and on-topic</span>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary" className="text-xs">
                ✗
              </Badge>
              <span>No harassment, hate speech, or inappropriate content</span>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary" className="text-xs">
                ✗
              </Badge>
              <span>No spam, promotional content, or fake profiles</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
