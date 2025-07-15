"use client"

import { AlertTriangleIcon, CheckCircleIcon, ClockIcon, TrendingUpIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface StudentActivity {
  studentName: string
  studentId: string
  course: string
  activity: string
  title: string
  timestamp: string
  status: string
}

interface RecentStudentActivityProps {
  activities: StudentActivity[]
}

export function RecentStudentActivity({ activities }: RecentStudentActivityProps) {
  const getActivityIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircleIcon className="h-4 w-4 text-green-600" />
      case "excellent":
        return <TrendingUpIcon className="h-4 w-4 text-blue-600" />
      case "pending":
        return <ClockIcon className="h-4 w-4 text-yellow-600" />
      case "absent":
        return <AlertTriangleIcon className="h-4 w-4 text-red-600" />
      default:
        return <ClockIcon className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "excellent":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "absent":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Student Activity</CardTitle>
        <CardDescription>Latest updates from your students</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <ClockIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No recent activity</p>
          </div>
        ) : (
          activities.map((activity, index) => (
            <div key={index} className="flex items-start space-x-4 p-3 border rounded-lg">
              <div className="flex-shrink-0 mt-1">{getActivityIcon(activity.status)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-medium truncate">
                    {activity.studentName} ({activity.studentId})
                  </h4>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {activity.course}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{formatTimestamp(activity.timestamp)}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-sm text-muted-foreground">{activity.activity}</div>
                  <div className="text-sm font-medium">{activity.title}</div>
                </div>
                <Badge className={getStatusColor(activity.status)} variant="secondary">
                  {activity.status}
                </Badge>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
