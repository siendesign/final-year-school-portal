"use client"
import { useDraggable } from "@dnd-kit/core"
import { BookOpen, Clock, GraduationCap, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ClassWithDetails } from "@/app/app/course-scheduling/page"

interface UnscheduledCourse {
  id: number
  code: string
  name: string
  department: string
  instructor: string
  credits: number
  capacity: number
  duration: number
  preferredDays: string[]
  preferredTimes: string[]
}

interface UnscheduledCoursesProps {
  courses: ClassWithDetails[]
  onScheduleCourse: (course: UnscheduledCourse) => void
  onEditCourse: (course: UnscheduledCourse) => void
}

function DraggableUnscheduledCourse({
  course,
  onSchedule,
  onEdit,
}: {
  course: UnscheduledCourse
  onSchedule: (course: UnscheduledCourse) => void
  onEdit: (course: UnscheduledCourse) => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `unscheduled-${course.id}`,
    data: { course, type: "unscheduled" },
  })

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-white border border-gray-200 rounded-lg p-3 cursor-move transition-all duration-200",
        "hover:shadow-md hover:border-blue-300",
        isDragging && "opacity-50 z-50",
      )}
      {...listeners}
      {...attributes}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="font-medium text-sm">{course.code}</div>
          <div className="text-xs text-muted-foreground truncate">{course.name}</div>
        </div>
        <Badge variant="outline" className="text-xs">
          {course.credits} Credits
        </Badge>
      </div>

      <div className="space-y-1 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <GraduationCap className="h-3 w-3" />
          <span className="truncate">{course.instructor}</span>
        </div>

        <div className="flex items-center gap-1">
          <Users className="h-3 w-3" />
          <span>Capacity: {course.capacity}</span>
        </div>

        <div className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          <span>{course.duration} minutes</span>
        </div>
      </div>

      {course.preferredDays.length > 0 && (
        <div className="mt-2">
          <div className="text-xs text-muted-foreground mb-1">Preferred Days:</div>
          <div className="flex flex-wrap gap-1">
            {course.preferredDays.map((day) => (
              <Badge key={day} variant="secondary" className="text-xs px-1 py-0">
                {day.slice(0, 3)}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2 mt-3">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 text-xs h-7 bg-transparent"
          onClick={(e) => {
            e.stopPropagation()
            onSchedule(course)
          }}
        >
          Schedule
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="flex-1 text-xs h-7"
          onClick={(e) => {
            e.stopPropagation()
            onEdit(course)
          }}
        >
          Edit
        </Button>
      </div>
    </div>
  )
}

export function UnscheduledCourses({ courses, onScheduleCourse, onEditCourse }: UnscheduledCoursesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <BookOpen className="h-5 w-5" />
          Unscheduled Courses
          <Badge variant="secondary" className="ml-auto">
            {courses.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {courses.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <div className="text-sm">All courses are scheduled</div>
          </div>
        ) : (
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {/* {courses.map((course) => (
              <DraggableUnscheduledCourse
                key={course.id}
                course={course}
                onSchedule={onScheduleCourse}
                onEdit={onEditCourse}
              />
            ))} */}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
