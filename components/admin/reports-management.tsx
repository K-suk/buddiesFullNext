"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Flag, Clock, CheckCircle, Eye, User } from "lucide-react"

interface Report {
  id: string
  reporter: {
    id: string
    displayName: string
    email: string
  }
  reportedUser: {
    id: string
    displayName: string
    email: string
  }
  match: {
    id: string
    category: string
  }
  reason: string
  description?: string
  status: "pending" | "reviewed" | "resolved"
  createdAt: string
  reviewedAt?: string
  reviewedBy?: string
  resolution?: string
}

const reasonLabels: Record<string, string> = {
  inappropriate_messages: "Inappropriate Messages",
  spam: "Spam or Repetitive Messages",
  fake_profile: "Fake Profile",
  no_show: "No Show",
  safety_concern: "Safety Concern",
  other: "Other",
}

export function ReportsManagement() {
  const [reports, setReports] = useState<Report[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [resolution, setResolution] = useState("")
  const [isResolving, setIsResolving] = useState(false)

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await fetch("/api/admin/reports")
        if (response.ok) {
          const data = await response.json()
          setReports(data.reports)
        }
      } catch (error) {
        console.error("Error fetching reports:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchReports()
  }, [])

  const handleResolveReport = async (reportId: string, action: "dismiss" | "warn" | "ban") => {
    setIsResolving(true)

    try {
      const response = await fetch(`/api/admin/reports/${reportId}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          resolution: resolution.trim(),
        }),
      })

      if (response.ok) {
        // Update the report in the list
        setReports((prev) =>
          prev.map((report) =>
            report.id === reportId
              ? {
                  ...report,
                  status: "resolved",
                  reviewedAt: new Date().toISOString(),
                  resolution: resolution.trim(),
                }
              : report,
          ),
        )
        setSelectedReport(null)
        setResolution("")
      }
    } catch (error) {
      console.error("Error resolving report:", error)
    } finally {
      setIsResolving(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "reviewed":
        return "bg-blue-100 text-blue-800"
      case "resolved":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const pendingReports = reports.filter((r) => r.status === "pending")
  const reviewedReports = reports.filter((r) => r.status === "reviewed")
  const resolvedReports = reports.filter((r) => r.status === "resolved")

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-muted rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-1/3"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const ReportCard = ({ report }: { report: Report }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4 flex-1">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-destructive text-destructive-foreground">
                {getInitials(report.reportedUser.displayName)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-semibold">{report.reportedUser.displayName}</h3>
                <Badge variant="outline" className="text-xs">
                  {report.match.category}
                </Badge>
                <Badge className={`text-xs ${getStatusColor(report.status)}`}>{report.status}</Badge>
              </div>

              <p className="text-sm text-muted-foreground mb-2">
                <strong>Reason:</strong> {reasonLabels[report.reason] || report.reason}
              </p>

              {report.description && (
                <p className="text-sm text-muted-foreground mb-2">
                  <strong>Details:</strong> {report.description}
                </p>
              )}

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  Reported by {report.reporter.displayName}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span suppressHydrationWarning>{formatDate(report.createdAt)}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" onClick={() => setSelectedReport(report)}>
                  <Eye className="w-4 h-4 mr-1" />
                  Review
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Review Report</DialogTitle>
                  <DialogDescription>Take action on this user report</DialogDescription>
                </DialogHeader>

                {selectedReport && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Reported User:</span>
                        <span className="text-sm">{selectedReport.reportedUser.displayName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Reporter:</span>
                        <span className="text-sm">{selectedReport.reporter.displayName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Reason:</span>
                        <span className="text-sm">{reasonLabels[selectedReport.reason]}</span>
                      </div>
                      {selectedReport.description && (
                        <div>
                          <span className="text-sm font-medium">Description:</span>
                          <p className="text-sm text-muted-foreground mt-1">{selectedReport.description}</p>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="resolution">Resolution Notes</Label>
                      <Textarea
                        id="resolution"
                        placeholder="Add notes about your decision..."
                        value={resolution}
                        onChange={(e) => setResolution(e.target.value)}
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleResolveReport(selectedReport.id, "dismiss")}
                        disabled={isResolving}
                        className="flex-1"
                      >
                        Dismiss
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleResolveReport(selectedReport.id, "warn")}
                        disabled={isResolving}
                        className="flex-1"
                      >
                        Warn User
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleResolveReport(selectedReport.id, "ban")}
                        disabled={isResolving}
                        className="flex-1"
                      >
                        Ban User
                      </Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <Tabs defaultValue="pending" className="space-y-6">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="pending" className="flex items-center gap-2">
          <Flag className="w-4 h-4" />
          Pending ({pendingReports.length})
        </TabsTrigger>
        <TabsTrigger value="reviewed" className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Reviewed ({reviewedReports.length})
        </TabsTrigger>
        <TabsTrigger value="resolved" className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          Resolved ({resolvedReports.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="pending" className="space-y-4">
        {pendingReports.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-semibold text-green-600 mb-2">All Clear!</h3>
              <p className="text-muted-foreground">No pending reports to review.</p>
            </CardContent>
          </Card>
        ) : (
          pendingReports.map((report) => <ReportCard key={report.id} report={report} />)
        )}
      </TabsContent>

      <TabsContent value="reviewed" className="space-y-4">
        {reviewedReports.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground">No reports currently under review.</p>
            </CardContent>
          </Card>
        ) : (
          reviewedReports.map((report) => <ReportCard key={report.id} report={report} />)
        )}
      </TabsContent>

      <TabsContent value="resolved" className="space-y-4">
        {resolvedReports.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground">No resolved reports yet.</p>
            </CardContent>
          </Card>
        ) : (
          resolvedReports.map((report) => <ReportCard key={report.id} report={report} />)
        )}
      </TabsContent>
    </Tabs>
  )
}
