import { Suspense } from "react"
import { VerifyMagicLink } from "@/components/auth/verify-magic-link"

export default function VerifyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <Suspense fallback={<div>Loading...</div>}>
        <VerifyMagicLink />
      </Suspense>
    </div>
  )
}
