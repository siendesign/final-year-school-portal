"use client"

import * as React from "react"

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

// Helper function to convert time string to minutes
const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

// Helper function to check if two time slots overlap
const timeSlotsOverlap = (slot1: ScheduleSlot, slot2: ScheduleSlot): boolean => {
  if (slot1.day !== slot2.day) return false

  const start1 = timeToMinutes(slot1.startTime)
  const end1 = timeToMinutes(slot1.endTime)
  const start2 = timeToMinutes(slot2.startTime)
  const end2 = timeToMinutes(slot2.endTime)

  return start1 < end2 && start2 < end1
}

// Hook to detect conflicts in course scheduling
export function useConflictDetector(scheduledCourses: ScheduledCourse[]): Conflict[] {
  return React.useMemo(() => {
    const conflicts: Conflict[] = []

    // Check for room conflicts
    const roomConflicts = new Map<string, ScheduledCourse[]>()

    scheduledCourses.forEach((course) => {
      course.schedule.forEach((slot) => {
        const key = `${course.room}-${slot.day}-${slot.startTime}-${slot.endTime}`

        // Check for overlapping time slots in the same room
        scheduledCourses.forEach((otherCourse) => {
          if (course.id === otherCourse.id) return
          if (course.room !== otherCourse.room) return

          otherCourse.schedule.forEach((otherSlot) => {
            if (timeSlotsOverlap(slot, otherSlot)) {
              const conflictKey = `room-${course.room}-${slot.day}`
              if (!roomConflicts.has(conflictKey)) {
                roomConflicts.set(conflictKey, [])
              }
              const existingCourses = roomConflicts.get(conflictKey)!
              if (!existingCourses.find((c) => c.id === course.id)) {
                existingCourses.push(course)
              }
              if (!existingCourses.find((c) => c.id === otherCourse.id)) {
                existingCourses.push(otherCourse)
              }
            }
          })
        })
      })
    })

    // Add room conflicts
    roomConflicts.forEach((courses, key) => {
      if (courses.length > 1) {
        const room = key.split("-")[1]
        const day = key.split("-")[2]
        conflicts.push({
          type: "room",
          courses: courses.map((c) => c.id),
          message: `Room ${room} is double-booked on ${day}`,
          severity: "high",
        })
      }
    })

    // Check for instructor conflicts
    const instructorConflicts = new Map<string, ScheduledCourse[]>()

    scheduledCourses.forEach((course) => {
      course.schedule.forEach((slot) => {
        // Check for overlapping time slots for the same instructor
        scheduledCourses.forEach((otherCourse) => {
          if (course.id === otherCourse.id) return
          if (course.instructor !== otherCourse.instructor) return

          otherCourse.schedule.forEach((otherSlot) => {
            if (timeSlotsOverlap(slot, otherSlot)) {
              const conflictKey = `instructor-${course.instructor}-${slot.day}`
              if (!instructorConflicts.has(conflictKey)) {
                instructorConflicts.set(conflictKey, [])
              }
              const existingCourses = instructorConflicts.get(conflictKey)!
              if (!existingCourses.find((c) => c.id === course.id)) {
                existingCourses.push(course)
              }
              if (!existingCourses.find((c) => c.id === otherCourse.id)) {
                existingCourses.push(otherCourse)
              }
            }
          })
        })
      })
    })

    // Add instructor conflicts
    instructorConflicts.forEach((courses, key) => {
      if (courses.length > 1) {
        const instructor = key.split("-").slice(1, -1).join("-")
        const day = key.split("-").slice(-1)[0]
        conflicts.push({
          type: "instructor",
          courses: courses.map((c) => c.id),
          message: `${instructor} is scheduled for multiple courses on ${day}`,
          severity: "high",
        })
      }
    })

    // Check for time conflicts (courses too close together)
    scheduledCourses.forEach((course) => {
      course.schedule.forEach((slot) => {
        scheduledCourses.forEach((otherCourse) => {
          if (course.id === otherCourse.id) return
          if (course.instructor !== otherCourse.instructor) return

          otherCourse.schedule.forEach((otherSlot) => {
            if (slot.day !== otherSlot.day) return

            const end1 = timeToMinutes(slot.endTime)
            const start2 = timeToMinutes(otherSlot.startTime)
            const timeBetween = Math.abs(start2 - end1)

            // Check if there's less than 15 minutes between classes
            if (timeBetween > 0 && timeBetween < 15) {
              conflicts.push({
                type: "time",
                courses: [course.id, otherCourse.id],
                message: `Less than 15 minutes between ${course.courseCode} and ${otherCourse.courseCode}`,
                severity: "medium",
              })
            }
          })
        })
      })
    })

    return conflicts
  }, [scheduledCourses])
}

// Component to display conflict information
interface ConflictDetectorProps {
  conflicts: Conflict[]
  scheduledCourses: ScheduledCourse[]
  onResolveConflict?: (conflict: Conflict) => void
}

export function ConflictDetector({ conflicts, scheduledCourses, onResolveConflict }: ConflictDetectorProps) {
  const highPriorityConflicts = conflicts.filter((c) => c.severity === "high")
  const mediumPriorityConflicts = conflicts.filter((c) => c.severity === "medium")
  const lowPriorityConflicts = conflicts.filter((c) => c.severity === "low")

  const getCourseInfo = (courseId: number) => {
    return scheduledCourses.find((c) => c.id === courseId)
  }

  if (conflicts.length === 0) {
    return (
      <div className="text-green-600 text-sm flex items-center gap-2">
        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
        No scheduling conflicts detected
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {highPriorityConflicts.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-red-600">High Priority Conflicts</h4>
          {highPriorityConflicts.map((conflict, index) => (
            <div key={index} className="bg-red-50 border border-red-200 rounded-md p-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-medium text-red-800">{conflict.message}</div>
                  <div className="text-xs text-red-600 mt-1">
                    Affected courses: {conflict.courses.map((id) => getCourseInfo(id)?.courseCode).join(", ")}
                  </div>
                </div>
                {onResolveConflict && (
                  <button
                    onClick={() => onResolveConflict(conflict)}
                    className="text-xs text-red-600 hover:text-red-800 underline"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {mediumPriorityConflicts.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-yellow-600">Medium Priority Conflicts</h4>
          {mediumPriorityConflicts.map((conflict, index) => (
            <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-medium text-yellow-800">{conflict.message}</div>
                  <div className="text-xs text-yellow-600 mt-1">
                    Affected courses: {conflict.courses.map((id) => getCourseInfo(id)?.courseCode).join(", ")}
                  </div>
                </div>
                {onResolveConflict && (
                  <button
                    onClick={() => onResolveConflict(conflict)}
                    className="text-xs text-yellow-600 hover:text-yellow-800 underline"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {lowPriorityConflicts.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-blue-600">Low Priority Conflicts</h4>
          {lowPriorityConflicts.map((conflict, index) => (
            <div key={index} className="bg-blue-50 border border-blue-200 rounded-md p-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-medium text-blue-800">{conflict.message}</div>
                  <div className="text-xs text-blue-600 mt-1">
                    Affected courses: {conflict.courses.map((id) => getCourseInfo(id)?.courseCode).join(", ")}
                  </div>
                </div>
                {onResolveConflict && (
                  <button
                    onClick={() => onResolveConflict(conflict)}
                    className="text-xs text-blue-600 hover:text-blue-800 underline"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
