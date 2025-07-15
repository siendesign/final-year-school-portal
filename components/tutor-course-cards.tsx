"use client"

import { TrendingUpIcon, UsersIcon, CalendarIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

interface Course {
  id: string
  name: string
  code: string
  credits: number
  color: string
  semester: string
  enrolledStudents: number
  averageAttendance: number
  averageGrade: number
  schedule: Array<{
    day: string
    time: string
    room: string
  }>
  recentActivity: Array<{
    type: string
    title: string
    dueDate?: string
    date?: string
    submitted?: number
    total?: number
    averageScore?: number
  }>
}

interface TutorCourseCardsProps {
  courses: Course[]
}

export function TutorCourseCards({ courses }: TutorCourseCardsProps) {
  const getGradeStatus = (grade: number) => {
    if (grade >= 90) return { status: "Excellent", variant: "default" as const }
    if (grade >= 80) return { status: "Good", variant: "secondary" as const }
    if (grade >= 70) return { status: "Average", variant: "outline" as const }
    return { status: "Needs Improvement", variant: "destructive" as const }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">My Courses</h3>
        <Badge variant="outline">{courses.length} Active Courses</Badge>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => {
          const { status, variant } = getGradeStatus(course.averageGrade)

          return (
            <Card key={course.id} className="relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: course.color }} />
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-base">{course.name}</CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {course.code}
                      </Badge>
                      <span>{course.credits} Credits</span>
                    </CardDescription>
                  </div>
                  <Badge variant={variant} className="text-xs">
                    {status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <UsersIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{course.enrolledStudents}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">Students</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <TrendingUpIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{course.averageGrade.toFixed(1)}%</span>
                    </div>
                    <div className="text-xs text-muted-foreground">Avg Grade</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Class Attendance</span>
                    <span className="font-medium">{course.averageAttendance.toFixed(1)}%</span>
                  </div>
                  <Progress value={course.averageAttendance} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-medium text-muted-foreground">Recent Activity</div>
                  {course.recentActivity.slice(0, 2).map((activity, index) => (
                    <div key={index} className="text-xs p-2 bg-muted/50 rounded">
                      <div className="font-medium">{activity.title}</div>
                      <div className="text-muted-foreground">
                        {activity.type === "assignment" && activity.submitted && activity.total
                          ? `${activity.submitted}/${activity.total} submitted`
                          : activity.averageScore
                            ? `Average: ${activity.averageScore}%`
                            : ""}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground">Schedule</div>
                  {course.schedule.slice(0, 2).map((schedule, index) => (
                    <div key={index} className="text-xs text-muted-foreground">
                      {schedule.day} {schedule.time} - {schedule.room}
                    </div>
                  ))}
                  {course.schedule.length > 2 && (
                    <div className="text-xs text-muted-foreground">+{course.schedule.length - 2} more</div>
                  )}
                </div>

                <Button variant="outline" size="sm" className="w-full bg-transparent">
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  View Course Details
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
