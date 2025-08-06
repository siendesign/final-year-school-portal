// app/api/schedules/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@/lib/generated/prisma'

const prisma = new PrismaClient()

// Day name to number mapping
const dayMap: Record<string, number> = {
  'sunday': 0,
  'monday': 1,
  'tuesday': 2,
  'wednesday': 3,
  'thursday': 4,
  'friday': 5,
  'saturday': 6
}

interface ScheduleSlot {
  day: string;
  startTime: string;
  endTime: string;
  duration: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    const { tutorId, classId, schedules, location } = body
    
    if (!tutorId || !schedules || !Array.isArray(schedules)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Missing required fields: tutorId and schedules array' 
        },
        { status: 400 }
      )
    }

    if (schedules.length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Schedules array cannot be empty' 
        },
        { status: 400 }
      )
    }

    // Check if tutor exists
    const tutorExists = await prisma.tutor.findUnique({
      where: { id: tutorId }
    })

    if (!tutorExists) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Tutor not found' 
        },
        { status: 404 }
      )
    }

    // Check if class exists (if classId is provided)
    if (classId) {
      const classExists = await prisma.class.findUnique({
        where: { id: classId }
      })

      if (!classExists) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Class not found' 
          },
          { status: 404 }
        )
      }
    }

    // Validate and process each schedule slot
    const processedSchedules = []
    const conflicts = []

    for (const schedule of schedules as ScheduleSlot[]) {
      const { day, startTime, endTime, duration } = schedule

      // Validate required fields for each schedule
      if (!day || !startTime) {
        return NextResponse.json(
          { 
            success: false, 
            error: `Missing required fields in schedule: day and startTime are required` 
          },
          { status: 400 }
        )
      }

      // Convert day name to number
      const dayOfWeek = dayMap[day.toLowerCase()]
      if (dayOfWeek === undefined) {
        return NextResponse.json(
          { 
            success: false, 
            error: `Invalid day name: ${day}. Use sunday, monday, tuesday, wednesday, thursday, friday, or saturday` 
          },
          { status: 400 }
        )
      }

      // Calculate end time if not provided or if duration is given
      let finalEndTime = endTime
      if (duration && duration > 0) {
        const [hours, minutes] = startTime.split(':').map(Number)
        const startMinutes = hours * 60 + minutes
        const endMinutes = startMinutes + duration
        const endHours = Math.floor(endMinutes / 60)
        const endMins = endMinutes % 60
        finalEndTime = `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`
      }

      // Create DateTime objects for time comparison
      const baseDate = '2024-01-01T'
      const startDateTime = new Date(`${baseDate}${startTime}:00.000Z`)
      const endDateTime = new Date(`${baseDate}${finalEndTime}:00.000Z`)

      // Validate times
      if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
        return NextResponse.json(
          { 
            success: false, 
            error: `Invalid time format for ${day}. Use HH:MM format (e.g., "09:00", "14:30")` 
          },
          { status: 400 }
        )
      }

      if (startDateTime >= endDateTime) {
        return NextResponse.json(
          { 
            success: false, 
            error: `Start time must be before end time for ${day}` 
          },
          { status: 400 }
        )
      }

      // Check for scheduling conflicts
      const existingSchedules = await prisma.schedule.findMany({
        where: {
          tutorId: tutorId,
          dayOfWeek: dayOfWeek,
          OR: [
            {
              AND: [
                { startTime: { lte: startDateTime } },
                { endTime: { gt: startDateTime } }
              ]
            },
            {
              AND: [
                { startTime: { lt: endDateTime } },
                { endTime: { gte: endDateTime } }
              ]
            },
            {
              AND: [
                { startTime: { gte: startDateTime } },
                { endTime: { lte: endDateTime } }
              ]
            }
          ]
        }
      })

      if (existingSchedules.length > 0) {
        conflicts.push(`${day}: ${startTime} - ${finalEndTime}`)
      }

      processedSchedules.push({
        tutorId,
        classId: classId || null,
        dayOfWeek,
        startTime: startDateTime,
        endTime: endDateTime,
        location: location || null,
        isRecurring: true
      })
    }

    // If there are conflicts, return them
    if (conflicts.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Schedule conflicts found for: ${conflicts.join(', ')}. Tutor already has schedules during these time slots.` 
        },
        { status: 409 }
      )
    }

    // Create all schedules in a transaction
    const createdSchedules = await prisma.$transaction(
      processedSchedules.map(scheduleData => 
        prisma.schedule.create({
          data: scheduleData,
          include: {
            tutor: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true
              }
            },
            class: {
              select: {
                id: true,
                classCode: true,
                className: true
              }
            }
          }
        })
      )
    )

    // Format response data
    const formattedSchedules = createdSchedules.map(schedule => ({
      id: schedule.id,
      tutorId: schedule.tutorId,
      classId: schedule.classId,
      day: Object.keys(dayMap).find(key => dayMap[key] === schedule.dayOfWeek),
      dayOfWeek: schedule.dayOfWeek,
      startTime: schedule.startTime.toISOString().substr(11, 5), // Return as HH:MM
      endTime: schedule.endTime.toISOString().substr(11, 5),     // Return as HH:MM
      location: schedule.location,
      isRecurring: schedule.isRecurring,
      tutor: schedule.tutor,
      class: schedule.class,
      createdAt: schedule.createdAt
    }))

    return NextResponse.json({
      success: true,
      message: `${createdSchedules.length} schedule(s) created successfully`,
      data: formattedSchedules,
      count: createdSchedules.length
    })

  } catch (error) {
    console.error('Error creating schedules:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error. Please try again later.' 
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}