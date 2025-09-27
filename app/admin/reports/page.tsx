import { AdminHeader } from "@/components/admin/admin-header"
import { ReportsManagement } from "@/components/admin/reports-management"

export default function AdminReportsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <AdminHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Reports Management</h1>
            <p className="text-muted-foreground">Review and moderate user reports to maintain platform safety</p>
          </div>
          <ReportsManagement />
        </div>
      </main>
    </div>
  )
}
