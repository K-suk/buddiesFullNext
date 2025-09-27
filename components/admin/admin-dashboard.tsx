"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, Flag, MessageCircle, TrendingUp, CheckCircle, Shield, Activity } from "lucide-react"
import Link from "next/link"

interface DashboardStats {
  totalUsers: number
  activeUsers: number
  totalMatches: number
  pendingReports: number
  resolvedReports: number
  totalMessages: number
  dailySignups: number
  matchSuccessRate: number
}

export function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/admin/stats")
        if (response.ok) {
          const data = await response.json()
          setStats(data.stats)
        }
      } catch (error) {
        console.error("Error fetching admin stats:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-muted rounded w-1/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Failed to load dashboard data</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Monitor and manage the UBC Connect platform</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-green-600">+{stats.dailySignups} today</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Users</p>
                <p className="text-2xl font-bold">{stats.activeUsers.toLocaleString()}</p>
              </div>
              <Activity className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <span className="text-muted-foreground">
                {Math.round((stats.activeUsers / stats.totalUsers) * 100)}% of total
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Matches</p>
                <p className="text-2xl font-bold">{stats.totalMatches.toLocaleString()}</p>
              </div>
              <MessageCircle className="h-8 w-8 text-accent" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <span className="text-muted-foreground">{stats.matchSuccessRate}% success rate</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Reports</p>
                <p className="text-2xl font-bold">{stats.pendingReports}</p>
              </div>
              <Flag className="h-8 w-8 text-destructive" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              {stats.pendingReports > 0 ? (
                <Badge variant="destructive" className="text-xs">
                  Needs Attention
                </Badge>
              ) : (
                <Badge variant="secondary" className="text-xs">
                  All Clear
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flag className="w-5 h-5 text-destructive" />
              Reports Management
            </CardTitle>
            <CardDescription>Review and moderate user reports</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Pending Reports</span>
                <Badge variant={stats.pendingReports > 0 ? "destructive" : "secondary"}>{stats.pendingReports}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Resolved Today</span>
                <Badge variant="secondary">{stats.resolvedReports}</Badge>
              </div>
              <Link href="/admin/reports">
                <Button className="w-full" variant={stats.pendingReports > 0 ? "default" : "outline"}>
                  {stats.pendingReports > 0 ? "Review Reports" : "View All Reports"}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              User Management
            </CardTitle>
            <CardDescription>Manage user accounts and profiles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Total Users</span>
                <Badge variant="secondary">{stats.totalUsers}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Active Users</span>
                <Badge variant="secondary">{stats.activeUsers}</Badge>
              </div>
              <Link href="/admin/users">
                <Button className="w-full bg-transparent" variant="outline">
                  Manage Users
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-accent" />
              System Health
            </CardTitle>
            <CardDescription>Monitor platform performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Messages Today</span>
                <Badge variant="secondary">{stats.totalMessages}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">System Status</span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Healthy
                </Badge>
              </div>
              <Link href="/admin/audit">
                <Button className="w-full bg-transparent" variant="outline">
                  View Audit Logs
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest platform events and actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3 border rounded-lg">
              <Flag className="w-4 h-4 text-destructive" />
              <div className="flex-1">
                <p className="text-sm font-medium">New report submitted</p>
                <p className="text-xs text-muted-foreground">User reported inappropriate messages - 5 minutes ago</p>
              </div>
              <Badge variant="destructive">High Priority</Badge>
            </div>

            <div className="flex items-center gap-4 p-3 border rounded-lg">
              <Users className="w-4 h-4 text-primary" />
              <div className="flex-1">
                <p className="text-sm font-medium">New user registration</p>
                <p className="text-xs text-muted-foreground">student@ubc.ca joined the platform - 12 minutes ago</p>
              </div>
              <Badge variant="secondary">Info</Badge>
            </div>

            <div className="flex items-center gap-4 p-3 border rounded-lg">
              <MessageCircle className="w-4 h-4 text-accent" />
              <div className="flex-1">
                <p className="text-sm font-medium">Match completed</p>
                <p className="text-xs text-muted-foreground">Coffee chat reached message limit - 18 minutes ago</p>
              </div>
              <Badge variant="secondary">Success</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
