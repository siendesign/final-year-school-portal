"use client"

import { BookOpenIcon, CalendarCheckIcon, GraduationCapIcon, UserIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

// Updated interface to match the API response structure
interface EnrolledClass {
  id: number
  classCode: string
  className: string
  credits: number
  semester: string
  year: number
  status: string
  midtermGrade: string | null
  finalGrade: string | null
  attendancePercentage: number | null
  tutor: {
    id: number
    firstName: string
    lastName: string
  } | null
  subject: {
    id: number
    name: string
    department: string | null
  }
}

interface ScheduleItem {
  id: number
  classCode: string | null
  className: string | null
  dayOfWeek: string
  startTime: string
  endTime: string
  location: string | null
  tutorName: string | null
}

interface CourseAttendanceCardsProps {
  enrolledClasses: EnrolledClass[]
  schedule?: ScheduleItem[]
  weeklySchedule?: {
    [key: string]: {
      id: number
      classCode: string | null
      className: string | null
      startTime: string
      endTime: string
      location: string | null
      tutorName: string | null
    }[]
  }
}

// Helper function to get schedule for a specific class
function getClassSchedule(classCode: string, weeklySchedule?: { [key: string]: any[] }): Array<{
  day: string
  time: string
  room: string
}> {
  if (!weeklySchedule) return []
  
  const scheduleItems: Array<{ day: string, time: string, room: string }> = []
  
  Object.entries(weeklySchedule).forEach(([day, classes]) => {
    const classSchedule = classes.find(c => c.classCode === classCode)
    if (classSchedule) {
      scheduleItems.push({
        day: day.charAt(0) + day.slice(1).toLowerCase(), // Convert "MONDAY" to "Monday"
        time: `${classSchedule.startTime} - ${classSchedule.endTime}`,
        room: classSchedule.location || 'TBA'
      })
    }
  })
  
  return scheduleItems
}

// Helper function to generate colors for courses
function getCourseColor(index: number): string {
  const colors = [
    '#3b82f6', // blue
    '#10b981', // emerald
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5cf6', // violet
    '#06b6d4', // cyan
    '#84cc16', // lime
    '#f97316', // orange
    '#ec4899', // pink
    '#6366f1', // indigo
  ]
  return colors[index % colors.length]
}

// Helper function to calculate attendance from percentage
function calculateAttendanceStats(attendancePercentage: number | null) {
  if (attendancePercentage === null) {
    return { attendedClasses: 0, totalClasses: 0, percentage: 0 }
  }
  
  // Estimate total classes based on a typical semester (assuming ~30 classes)
  const estimatedTotalClasses = 30
  const attendedClasses = Math.round((attendancePercentage / 100) * estimatedTotalClasses)
  
  return {
    attendedClasses,
    totalClasses: estimatedTotalClasses,
    percentage: attendancePercentage
  }
}

export function CourseAttendanceCards({ enrolledClasses, weeklySchedule  }: CourseAttendanceCardsProps) {
  const getAttendanceStatus = (percentage: number) => {
    if (percentage >= 90) return { status: "Excellent", variant: "default" as const }
    if (percentage >= 75) return { status: "Good", variant: "secondary" as const }
    if (percentage >= 60) return { status: "Average", variant: "outline" as const }
    return { status: "Poor", variant: "destructive" as const }
  }

  // Filter active courses only
  const activeCourses = enrolledClasses.filter(course => 
    course.status === 'ENROLLED' || course.status === 'ACTIVE'
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Course Attendance</h3>
        <Badge variant="outline">{enrolledClasses.length} Active Courses</Badge>
      </div>
      
      {enrolledClasses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCapIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No active courses found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {enrolledClasses.map((course, index) => {
            const { attendedClasses, totalClasses, percentage } = calculateAttendanceStats(course.attendancePercentage)
            const { status, variant } = getAttendanceStatus(percentage)
            const courseColor = getCourseColor(index)
            const schedule = getClassSchedule(course.classCode, weeklySchedule)
            const instructorName = course.tutor 
              ? `${course.tutor.firstName} ${course.tutor.lastName}` 
              : 'TBA'

            return (
              <Card key={course.id} className="relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: courseColor }} />
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-base">{course.className}</CardTitle>
                      <CardDescription className="flex items-center gap-1">
                        <UserIcon className="h-3 w-3" />
                        {instructorName}
                      </CardDescription>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline" className="text-xs px-1 py-0">
                          {course.classCode}
                        </Badge>
                        <span>{course.credits} credits</span>
                      </div>
                    </div>
                    {/* <Badge variant={variant} className="text-xs">
                      {status}
                    </Badge> */}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Attendance Rate</span>
                      <span className="font-medium">
                        {course.attendancePercentage !== null 
                          ? `${course.attendancePercentage.toFixed(1)}%` 
                          : 'N/A'
                        }
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div> */}

                  {/* <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <CalendarCheckIcon className="h-4 w-4 text-green-600" />
                      <div>
                        <div className="font-medium">{attendedClasses}</div>
                        <div className="text-xs text-muted-foreground">Attended</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpenIcon className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="font-medium">{totalClasses}</div>
                        <div className="text-xs text-muted-foreground">Total Classes</div>
                      </div>
                    </div>
                  </div> */}

                  {/* Grades Section */}
                  {(course.midtermGrade || course.finalGrade) && (
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {course.midtermGrade && (
                        <div>
                          <div className="text-xs font-medium text-muted-foreground">Midterm</div>
                          <div className="font-medium">{course.midtermGrade}</div>
                        </div>
                      )}
                      {course.finalGrade && (
                        <div>
                          <div className="text-xs font-medium text-muted-foreground">Final</div>
                          <div className="font-medium">{course.finalGrade}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Schedule Section */}
                  {schedule.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-muted-foreground">Schedule</div>
                      {schedule.map((scheduleItem, scheduleIndex) => (
                        <div key={scheduleIndex} className="text-xs text-muted-foreground">
                          {scheduleItem.day} {scheduleItem.time} 
                          {/* - {scheduleItem.room} */}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Subject/Department info */}
                  <div className="text-xs text-muted-foreground">
                    <span className="font-medium">{course.subject.name}</span>
                    {course.subject.department && (
                      <span> • {course.subject.department}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
