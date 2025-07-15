"use client"
import { CalendarIcon, ClockIcon, MapPinIcon, UsersIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface TodayClass {
  courseId: string
  courseName: string
  time: string
  room: string
  type: string
  topic: string
  studentsExpected: number
}

interface TutorScheduleProps {
  schedule: TodayClass[]
}

export function TutorSchedule({ schedule }: TutorScheduleProps) {
  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "lecture":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "tutorial":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "lab":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
      case "exam":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Today's Schedule</CardTitle>
        <CardDescription>Your classes and activities for today</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {schedule.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No classes scheduled for today</p>
          </div>
        ) : (
          schedule.map((classItem, index) => (
            <div key={index} className="flex items-start space-x-4 p-4 border rounded-lg">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <ClockIcon className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium truncate">{classItem.courseName}</h4>
                  <Badge className={getTypeColor(classItem.type)}>{classItem.type}</Badge>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <ClockIcon className="h-3 w-3 mr-1" />
                    {classItem.time}
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPinIcon className="h-3 w-3 mr-1" />
                    {classItem.room}
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <UsersIcon className="h-3 w-3 mr-1" />
                    {classItem.studentsExpected} students expected
                  </div>
                </div>
                <div className="mt-2 p-2 bg-muted/50 rounded text-sm">
                  <span className="font-medium">Topic: </span>
                  {classItem.topic}
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
