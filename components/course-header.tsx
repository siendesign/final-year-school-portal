"use client"

import { ArrowLeftIcon, BookOpenIcon, CalendarIcon, ClockIcon, MapPinIcon, UsersIcon } from "lucide-react"
import { useRouter } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Course {
  id: string
  name: string
  code: string
  credits: number
  color: string
  semester: string
  description: string
  enrolledStudents: number
  maxCapacity: number
  averageAttendance: number
  averageGrade: number
  passingRate: number
  schedule: Array<{
    day: string
    time: string
    room: string
    type: string
  }>
  officeHours: Array<{
    day: string
    time: string
    location: string
  }>
}

interface CourseHeaderProps {
  course: Course
}

export function CourseHeader({ course }: CourseHeaderProps) {
  const router = useRouter()

  return (
    <div className="space-y-6">
      {/* Navigation */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>

      {/* Course Header */}
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-3 h-8 rounded" style={{ backgroundColor: course.color }} />
              <div>
                <h1 className="text-3xl font-bold tracking-tight">{course.name}</h1>
                <div className="flex items-center gap-4 text-muted-foreground">
                  <span className="font-medium">{course.code}</span>
                  <span>•</span>
                  <span>{course.credits} Credits</span>
                  <span>•</span>
                  <span>{course.semester}</span>
                </div>
              </div>
            </div>
            <p className="text-muted-foreground max-w-3xl">{course.description}</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Enrollment</CardTitle>
              <UsersIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {course.enrolledStudents}/{course.maxCapacity}
              </div>
              <p className="text-xs text-muted-foreground">
                {Math.round((course.enrolledStudents / course.maxCapacity) * 100)}% capacity
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
              <BookOpenIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{course.averageGrade.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">Class average</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{course.averageAttendance.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">Average attendance</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Passing Rate</CardTitle>
              <BookOpenIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{course.passingRate.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">Students passing</p>
            </CardContent>
          </Card>
        </div>

        {/* Schedule and Office Hours */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Class Schedule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {course.schedule.map((schedule, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-1">
                    <div className="font-medium">{schedule.day}</div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <ClockIcon className="h-3 w-3" />
                      {schedule.time}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPinIcon className="h-3 w-3" />
                      {schedule.room}
                    </div>
                  </div>
                  <Badge variant="outline">{schedule.type}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Office Hours</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {course.officeHours.map((hours, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-1">
                    <div className="font-medium">{hours.day}</div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <ClockIcon className="h-3 w-3" />
                      {hours.time}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPinIcon className="h-3 w-3" />
                      {hours.location}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
