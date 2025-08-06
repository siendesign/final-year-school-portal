"use client"

import { AlertCircleIcon, BellIcon, PinIcon, PlusIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface Announcement {
  id: string
  title: string
  content: string
  date: string
  priority: string
  pinned: boolean
}

interface CourseAnnouncementsProps {
  announcements: Announcement[]
}

export function CourseAnnouncements({ announcements }: CourseAnnouncementsProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high":
        return <AlertCircleIcon className="h-4 w-4" />
      case "medium":
        return <BellIcon className="h-4 w-4" />
      default:
        return <BellIcon className="h-4 w-4" />
    }
  }

  // Sort announcements: pinned first, then by date (newest first)
  const sortedAnnouncements = [...announcements].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1
    if (!a.pinned && b.pinned) return 1
    return new Date(b.date).getTime() - new Date(a.date).getTime()
  })

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Course Announcements</CardTitle>
            <CardDescription>Important updates and notifications for your students</CardDescription>
          </div>
          <Button size="sm">
            <PlusIcon className="mr-2 h-4 w-4" />
            New Announcement
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {sortedAnnouncements.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <BellIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No announcements yet</p>
            <p className="text-sm">Create your first announcement to keep students informed</p>
          </div>
        ) : (
          sortedAnnouncements.map((announcement) => (
            <div
              key={announcement.id}
              className={`p-4 border rounded-lg space-y-3 ${announcement.pinned ? "border-primary bg-primary/5" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {announcement.pinned && <PinIcon className="h-4 w-4 text-primary" />}
                    <h4 className="font-medium">{announcement.title}</h4>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{new Date(announcement.date).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getPriorityColor(announcement.priority)} variant="secondary">
                    <span className="flex items-center gap-1">
                      {getPriorityIcon(announcement.priority)}
                      {announcement.priority}
                    </span>
                  </Badge>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{announcement.content}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Edit
                </Button>
                <Button variant="outline" size="sm">
                  {announcement.pinned ? "Unpin" : "Pin"}
                </Button>
                <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 bg-transparent">
                  Delete
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
