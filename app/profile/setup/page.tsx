import { ProfileSetupForm } from "@/components/profile/profile-setup-form"

export default function ProfileSetupPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <ProfileSetupForm />
      </div>
    </div>
  )
}
