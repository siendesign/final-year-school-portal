"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Course {
  id: string
  name: string
  instructor: string
  color: string
  schedule: Array<{
    day: string
    time: string
    room: string
  }>
}

interface WeeklyTimetableProps {
  courses: Course[]
}

const timeSlots = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"]

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

export function WeeklyTimetable({ courses }: WeeklyTimetableProps) {
  const [currentWeek, setCurrentWeek] = React.useState(0)

  // Create a schedule map for easy lookup
  const scheduleMap = React.useMemo(() => {
    const map: Record<string, Array<{ course: Course; schedule: Course["schedule"][0] }>> = {}

    courses.forEach((course) => {
      course.schedule.forEach((schedule) => {
        const key = `${schedule.day}-${schedule.time.split("-")[0]}`
        if (!map[key]) {
          map[key] = []
        }
        map[key].push({ course, schedule })
      })
    })

    return map
  }, [courses])

  const getClassForSlot = (day: string, time: string) => {
    const key = `${day}-${time}`
    return scheduleMap[key]?.[0] || null
  }

  const getCurrentWeekDates = () => {
    const today = new Date()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay() + 1 + currentWeek * 7) // Start from Monday

    return days.map((_, index) => {
      const date = new Date(startOfWeek)
      date.setDate(startOfWeek.getDate() + index)
      return date
    })
  }

  const weekDates = getCurrentWeekDates()

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Weekly Timetable</CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setCurrentWeek(currentWeek - 1)}>
              <ChevronLeftIcon className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium">
              {weekDates[0].toLocaleDateString()} - {weekDates[4].toLocaleDateString()}
            </span>
            <Button variant="outline" size="sm" onClick={() => setCurrentWeek(currentWeek + 1)}>
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="grid grid-cols-6 gap-1 min-w-[800px]">
            {/* Header */}
            <div className="p-2 text-center font-medium text-sm">Time</div>
            {days.map((day, index) => (
              <div key={day} className="p-2 text-center font-medium text-sm">
                <div>{day}</div>
                <div className="text-xs text-muted-foreground">{weekDates[index].toLocaleDateString()}</div>
              </div>
            ))}

            {/* Time slots */}
            {timeSlots.map((time) => (
              <React.Fragment key={time}>
                <div className="p-2 text-center text-sm font-medium border-r">{time}</div>
                {days.map((day) => {
                  const classInfo = getClassForSlot(day, time)
                  return (
                    <div key={`${day}-${time}`} className="p-1 border border-gray-200 min-h-[60px]">
                      {classInfo && (
                        <div
                          className="h-full rounded p-2 text-xs text-white"
                          style={{ backgroundColor: classInfo.course.color }}
                        >
                          <div className="font-medium truncate">{classInfo.course.name}</div>
                          <div className="truncate">{classInfo.schedule.room}</div>
                          <div className="truncate">{classInfo.schedule.time}</div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
