"use client"

import * as React from "react"
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core"
import { Clock, AlertTriangle, Users, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface TimeSlot {
  id: string
  label: string
  value: string
}

interface Day {
  id: string
  label: string
  short: string
}

interface ScheduleSlot {
  day: string
  startTime: string
  endTime: string
  duration: number
}

interface ScheduledCourse {
  id: number
  courseId: number
  courseCode: string
  courseName: string
  instructor: string
  room: string
  department: string
  credits: number
  capacity: number
  enrolled: number
  color: string
  schedule: ScheduleSlot[]
}

interface Conflict {
  type: "room" | "instructor" | "time"
  courses: number[]
  message: string
  severity: "high" | "medium" | "low"
}

interface ScheduleGridProps {
  timeSlots: TimeSlot[]
  days: Day[]
  scheduledCourses: ScheduledCourse[]
  conflicts: Conflict[]
  onCourseMove: (courseId: number, newSlot: { day: string; startTime: string }) => void
  onCourseClick: (course: ScheduledCourse) => void
  selectedDepartment?: string
  selectedInstructor?: string
  selectedRoom?: string
}

// Helper function to convert time string to minutes
const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

// Helper function to check if a course occupies a specific time slot
const courseOccupiesSlot = (course: ScheduledCourse, day: string, timeSlot: string): boolean => {
  const slotMinutes = timeToMinutes(timeSlot)

  return course.schedule.some((slot) => {
    if (slot.day !== day) return false

    const startMinutes = timeToMinutes(slot.startTime)
    const endMinutes = timeToMinutes(slot.endTime)

    return slotMinutes >= startMinutes && slotMinutes < endMinutes
  })
}

// Helper function to get course conflicts for a specific slot
const getCourseConflicts = (course: ScheduledCourse, conflicts: Conflict[]): Conflict[] => {
  return conflicts.filter((conflict) => conflict.courses.includes(course.id))
}

// Draggable course component
function DraggableCourse({
  course,
  conflicts,
  onClick,
}: {
  course: ScheduledCourse
  conflicts: Conflict[]
  onClick: (course: ScheduledCourse) => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `course-${course.id}`,
    data: { course },
  })

  const courseConflicts = getCourseConflicts(course, conflicts)
  const hasConflicts = courseConflicts.length > 0
  const highPriorityConflicts = courseConflicts.filter((c) => c.severity === "high")

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={cn(
              "relative p-2 rounded-md text-white text-xs cursor-move transition-all duration-200",
              "hover:shadow-lg hover:scale-105",
              isDragging && "opacity-50 z-50",
              hasConflicts && "ring-2 ring-red-400 ring-opacity-60",
            )}
            style={{
              backgroundColor: course.color,
              ...style,
            }}
            onClick={() => onClick(course)}
          >
            {hasConflicts && (
              <AlertTriangle className="absolute -top-1 -right-1 h-3 w-3 text-red-500 bg-white rounded-full p-0.5" />
            )}

            <div className="font-medium truncate">{course.courseCode}</div>
            <div className="text-xs opacity-90 truncate">{course.courseName}</div>

            <div className="flex items-center gap-1 mt-1 text-xs opacity-80">
              <MapPin className="h-3 w-3" />
              <span className="truncate">{course.room}</span>
            </div>

            <div className="flex items-center gap-1 text-xs opacity-80">
              <Users className="h-3 w-3" />
              <span>
                {course.enrolled}/{course.capacity}
              </span>
            </div>

            {highPriorityConflicts.length > 0 && (
              <Badge variant="destructive" className="absolute -bottom-1 -right-1 text-xs px-1 py-0">
                {highPriorityConflicts.length}
              </Badge>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <div className="space-y-1">
            <div className="font-medium">
              {course.courseCode} - {course.courseName}
            </div>
            <div className="text-sm">Instructor: {course.instructor}</div>
            <div className="text-sm">Room: {course.room}</div>
            <div className="text-sm">
              Enrollment: {course.enrolled}/{course.capacity}
            </div>
            {courseConflicts.length > 0 && (
              <div className="border-t pt-1 mt-2">
                <div className="text-red-400 font-medium text-xs">Conflicts:</div>
                {courseConflicts.map((conflict, index) => (
                  <div key={index} className="text-xs text-red-300">
                    • {conflict.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

// Droppable time slot component
function DroppableTimeSlot({
  day,
  timeSlot,
  courses,
  conflicts,
  onCourseClick,
}: {
  day: string
  timeSlot: string
  courses: ScheduledCourse[]
  conflicts: Conflict[]
  onCourseClick: (course: ScheduledCourse) => void
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: `${day}-${timeSlot}`,
    data: { day, timeSlot },
  })

  const slotCourses = courses.filter((course) => courseOccupiesSlot(course, day, timeSlot))
  const hasConflicts = slotCourses.some((course) => getCourseConflicts(course, conflicts).length > 0)

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "min-h-[60px] border border-gray-200 p-1 transition-colors duration-200",
        isOver && "bg-blue-50 border-blue-300",
        hasConflicts && "bg-red-50 border-red-200",
      )}
    >
      <div className="space-y-1">
        {slotCourses.map((course) => (
          <DraggableCourse key={course.id} course={course} conflicts={conflicts} onClick={onCourseClick} />
        ))}
      </div>
    </div>
  )
}

export function ScheduleGrid({
  timeSlots,
  days,
  scheduledCourses,
  conflicts,
  onCourseMove,
  onCourseClick,
  selectedDepartment,
  selectedInstructor,
  selectedRoom,
}: ScheduleGridProps) {
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [draggedCourse, setDraggedCourse] = React.useState<ScheduledCourse | null>(null)

  // Filter courses based on selected filters
  const filteredCourses = React.useMemo(() => {
    return scheduledCourses.filter((course) => {
      if (selectedDepartment && course.department !== selectedDepartment) return false
      if (selectedInstructor && course.instructor !== selectedInstructor) return false
      if (selectedRoom && course.room !== selectedRoom) return false
      return true
    })
  }, [scheduledCourses, selectedDepartment, selectedInstructor, selectedRoom])

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
    const courseData = event.active.data.current?.course
    if (courseData) {
      setDraggedCourse(courseData)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.data.current?.course) {
      const course = active.data.current.course as ScheduledCourse
      const dropData = over.data.current as { day: string; timeSlot: string }

      if (dropData) {
        onCourseMove(course.id, {
          day: dropData.day,
          startTime: dropData.timeSlot,
        })
      }
    }

    setActiveId(null)
    setDraggedCourse(null)
  }

  // Get working hours (8 AM to 6 PM)
  const workingHours = timeSlots.filter((slot) => {
    const minutes = timeToMinutes(slot.value)
    return minutes >= 480 && minutes <= 1080 // 8:00 AM to 6:00 PM
  })

  return (
    <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Header */}
              <div className="grid grid-cols-8 border-b bg-gray-50">
                <div className="p-3 border-r font-medium text-sm flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Time
                </div>
                {days.slice(0, 7).map((day) => (
                  <div key={day.id} className="p-3 border-r font-medium text-sm text-center">
                    <div>{day.short}</div>
                    <div className="text-xs text-muted-foreground">{day.label}</div>
                  </div>
                ))}
              </div>

              {/* Time slots */}
              <div className="divide-y">
                {workingHours.map((timeSlot) => (
                  <div key={timeSlot.id} className="grid grid-cols-8">
                    <div className="p-2 border-r bg-gray-50 text-sm font-medium text-center">{timeSlot.label}</div>
                    {days.slice(0, 7).map((day) => (
                      <DroppableTimeSlot
                        key={`${day.id}-${timeSlot.id}`}
                        day={day.id}
                        timeSlot={timeSlot.value}
                        courses={filteredCourses}
                        conflicts={conflicts}
                        onCourseClick={onCourseClick}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Drag overlay */}
      <DragOverlay>
        {draggedCourse && (
          <div className="p-2 rounded-md text-white text-xs shadow-lg" style={{ backgroundColor: draggedCourse.color }}>
            <div className="font-medium">{draggedCourse.courseCode}</div>
            <div className="text-xs opacity-90">{draggedCourse.courseName}</div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
