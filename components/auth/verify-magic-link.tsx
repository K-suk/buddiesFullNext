"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Loader2, CheckCircle, XCircle } from "lucide-react"

export function VerifyMagicLink() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("")

  useEffect(() => {
    const token = searchParams.get("token")

    if (!token) {
      setStatus("error")
      setMessage("Invalid verification link")
      return
    }

    const verifyToken = async () => {
      try {
        const response = await fetch("/api/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        })

        const data = await response.json()

        if (response.ok) {
          setStatus("success")
          setMessage("Successfully signed in!")

          // Redirect to profile setup or app
          setTimeout(() => {
            if (data.needsProfile) {
              router.push("/profile/setup")
            } else {
              router.push("/app")
            }
          }, 2000)
        } else {
          setStatus("error")
          setMessage(data.error || "Verification failed")
        }
      } catch (error) {
        setStatus("error")
        setMessage("Network error occurred")
      }
    }

    verifyToken()
  }, [searchParams, router])

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4">
          {status === "loading" && <Loader2 className="w-6 h-6 text-primary animate-spin" />}
          {status === "success" && <CheckCircle className="w-6 h-6 text-green-600" />}
          {status === "error" && <XCircle className="w-6 h-6 text-destructive" />}
        </div>
        <CardTitle className="text-2xl">
          {status === "loading" && "Verifying..."}
          {status === "success" && "Welcome!"}
          {status === "error" && "Verification Failed"}
        </CardTitle>
        <CardDescription>
          {status === "loading" && "Please wait while we verify your magic link"}
          {status === "success" && "Redirecting you to the app..."}
          {status === "error" && "There was a problem with your verification link"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {message && (
          <Alert className={status === "success" ? "border-green-200 bg-green-50" : ""}>
            <AlertDescription className={status === "success" ? "text-green-800" : ""}>{message}</AlertDescription>
          </Alert>
        )}

        {status === "error" && (
          <div className="mt-4 text-center">
            <Button onClick={() => router.push("/auth/sign-in")} variant="outline">
              Try Again
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
