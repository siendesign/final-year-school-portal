// app/api/attendance/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { AttendanceStatus, AttendanceType, PrismaClient } from "@/lib/generated/prisma";

const prisma = new PrismaClient();

// Types and Interfaces
interface StudentAttendance {
    studentId: string;
    name: string;
    status: string;
    type: string;
  }
  
  interface ClassInfo {
    classCode: string;
    className: string;
  }
  
  interface DateGroup {
    date: string;
    fullDate: Date;
    class: ClassInfo;
    attendanceCount: number;
    students: StudentAttendance[];
  }
  
  interface AttendanceResponse {
    success: boolean;
    data: any[];
    count: number;
    classId?: number;
  }
  
  interface ErrorResponse {
    success: boolean;
    error: string;
    message: string;
  }
  
  export async function GET(request: NextRequest): Promise<NextResponse<AttendanceResponse | ErrorResponse>> {
    try {
      const { searchParams } = new URL(request.url);
      const date = searchParams.get('date');
      const startDate = searchParams.get('startDate');
      const endDate = searchParams.get('endDate');
      const classIdParam = searchParams.get('classId');
  
      let whereClause: any = {};
  
      // Class ID query - returns list of dates for that class
      if (classIdParam) {
        const classId = parseInt(classIdParam, 10);
        
        if (isNaN(classId)) {
          return NextResponse.json(
            { 
              success: false, 
              error: 'Invalid class ID',
              message: 'Class ID must be a valid number' 
            },
            { status: 400 }
          );
        }
  
        whereClause.classId = classId;
  
        // Optional date filtering for class
        if (startDate && endDate) {
          whereClause.date = {
            gte: new Date(startDate),
            lte: new Date(endDate)
          };
        }
  
        const attendanceRecords = await prisma.attendance.findMany({
          where: whereClause,
          select: {
            date: true,
            status: true,
            type: true,
            student: {
              select: {
                studentId: true,
                firstName: true,
                lastName: true
              }
            },
            class: {
              select: {
                classCode: true,
                className: true
              }
            }
          },
          orderBy: {
            date: 'desc'
          }
        });
  
        // Group by date and return unique dates with attendance summary
        const dateGroups: Record<string, DateGroup> = attendanceRecords.reduce((acc, record) => {
          const dateKey = record.date.toISOString().split('T')[0]; // YYYY-MM-DD format
          
          if (!acc[dateKey]) {
            acc[dateKey] = {
              date: dateKey,
              fullDate: record.date,
              class: record.class!,
              attendanceCount: 0,
              students: []
            };
          }
          
          acc[dateKey].attendanceCount++;
          acc[dateKey].students.push({
            studentId: record.student.studentId,
            name: `${record.student.firstName} ${record.student.lastName}`,
            status: record.status,
            type: record.type
          });
          
          return acc;
        }, {} as Record<string, DateGroup>);
  
        const datesList = Object.values(dateGroups);
  
        return NextResponse.json({
          success: true,
          data: datesList,
          count: datesList.length,
          classId: classId
        });
      }
  
      // Single date query
      if (date) {
        const targetDate = new Date(date);
        
        if (isNaN(targetDate.getTime())) {
          return NextResponse.json(
            { 
              success: false, 
              error: 'Invalid date format',
              message: 'Date must be in YYYY-MM-DD format' 
            },
            { status: 400 }
          );
        }
  
        const startOfDay = new Date(targetDate);
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(targetDate);
        endOfDay.setHours(23, 59, 59, 999);
  
        whereClause.date = {
          gte: startOfDay,
          lte: endOfDay
        };
      }
      // Date range query
      else if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
  
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
          return NextResponse.json(
            { 
              success: false, 
              error: 'Invalid date format',
              message: 'Start and end dates must be in YYYY-MM-DD format' 
            },
            { status: 400 }
          );
        }
  
        whereClause.date = {
          gte: start,
          lte: end
        };
      }
      // If no date parameters, return today's attendance
      else {
        const today = new Date();
        const startOfDay = new Date(today);
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(today);
        endOfDay.setHours(23, 59, 59, 999);
  
        whereClause.date = {
          gte: startOfDay,
          lte: endOfDay
        };
      }
  
      const attendanceRecords = await prisma.attendance.findMany({
        where: whereClause,
        include: {
          student: {
            select: {
              id: true,
              studentId: true,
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
          },
          tutor: {
            select: {
              id: true,
              tutorId: true,
              firstName: true,
              lastName: true
            }
          }
        },
        orderBy: {
          date: 'desc'
        }
      });
  
      return NextResponse.json({
        success: true,
        data: attendanceRecords,
        count: attendanceRecords.length
      });
  
    } catch (error) {
      console.error('Error fetching attendance:', error);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Failed to fetch attendance records',
          message: error instanceof Error ? error.message : 'Unknown error occurred'
        },
        { status: 500 }
      );
    } finally {
      await prisma.$disconnect();
    }
  }
  
  // Updated POST method with upsert logic
  interface CreateAttendanceRequest {
    studentId: number;
    classId?: number;
    tutorId?: number;
    date: string;
    status: AttendanceStatus;
    type: AttendanceType;
    notes?: string;
    markedBy?: string;
  }
  
  export async function POST(request: NextRequest): Promise<NextResponse<any>> {
    try {
      const body: CreateAttendanceRequest = await request.json();
      const { studentId, classId, tutorId, date, status, type, notes, markedBy } = body;
  
      // Validate required fields
      if (!studentId || !date || !status || !type) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Missing required fields',
            message: 'studentId, date, status, and type are required' 
          },
          { status: 400 }
        );
      }
  
      const attendanceDate = new Date(date);
      if (isNaN(attendanceDate.getTime())) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Invalid date format',
            message: 'Date must be a valid ISO date string' 
          },
          { status: 400 }
        );
      }
  
      // Validate enum values
      const validStatuses = Object.values(AttendanceStatus);
      const validTypes = Object.values(AttendanceType);
  
      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Invalid status',
            message: `Status must be one of: ${validStatuses.join(', ')}` 
          },
          { status: 400 }
        );
      }
  
      if (!validTypes.includes(type)) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Invalid type',
            message: `Type must be one of: ${validTypes.join(', ')}` 
          },
          { status: 400 }
        );
      }
  
      // Create date range for the same day (to handle different times on same date)
      const startOfDay = new Date(attendanceDate);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(attendanceDate);
      endOfDay.setHours(23, 59, 59, 999);
  
      // Build where clause for finding existing record
      const whereClause: any = {
        studentId,
        type,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      };
  
      // Add classId or tutorId to the where clause based on what's provided
      if (classId) {
        whereClause.classId = classId;
      } else if (tutorId) {
        whereClause.tutorId = tutorId;
      }
  
      // Check if attendance record already exists for this student on this date
      const existingRecord = await prisma.attendance.findFirst({
        where: whereClause,
        include: {
          student: {
            select: {
              studentId: true,
              firstName: true,
              lastName: true
            }
          },
          class: {
            select: {
              classCode: true,
              className: true
            }
          },
          tutor: {
            select: {
              tutorId: true,
              firstName: true,
              lastName: true
            }
          }
        }
      });
  
      let attendanceRecord;
      let isUpdate = false;
  
      if (existingRecord) {
        // Update existing record
        attendanceRecord = await prisma.attendance.update({
          where: { id: existingRecord.id },
          data: {
            status,
            notes: notes || null,
            markedBy: markedBy || null,
            markedAt: new Date(), // Update the marked timestamp
            // Keep original date but update other fields
          },
          include: {
            student: {
              select: {
                studentId: true,
                firstName: true,
                lastName: true
              }
            },
            class: {
              select: {
                classCode: true,
                className: true
              }
            },
            tutor: {
              select: {
                tutorId: true,
                firstName: true,
                lastName: true
              }
            }
          }
        });
        isUpdate = true;
      } else {
        // Create new record
        attendanceRecord = await prisma.attendance.create({
          data: {
            studentId,
            classId: classId || null,
            tutorId: tutorId || null,
            date: attendanceDate,
            status,
            type,
            notes: notes || null,
            markedBy: markedBy || null
          },
          include: {
            student: {
              select: {
                studentId: true,
                firstName: true,
                lastName: true
              }
            },
            class: {
              select: {
                classCode: true,
                className: true
              }
            },
            tutor: {
              select: {
                tutorId: true,
                firstName: true,
                lastName: true
              }
            }
          }
        });
      }
  
      return NextResponse.json({
        success: true,
        data: attendanceRecord,
        action: isUpdate ? 'updated' : 'created',
        message: isUpdate 
          ? `Attendance record updated for ${attendanceRecord.student.firstName} ${attendanceRecord.student.lastName}`
          : `Attendance record created for ${attendanceRecord.student.firstName} ${attendanceRecord.student.lastName}`
      });
  
    } catch (error) {
      console.error('Error creating/updating attendance:', error);
      
      // Handle Prisma unique constraint errors
      if (error instanceof Error && error.message.includes('Unique constraint')) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Duplicate attendance record',
            message: 'An attendance record already exists for this student on this date' 
          },
          { status: 409 }
        );
      }
  
      return NextResponse.json(
        { 
          success: false, 
          error: 'Failed to create/update attendance record',
          message: error instanceof Error ? error.message : 'Unknown error occurred'
        },
        { status: 500 }
      );
    } finally {
      await prisma.$disconnect();
    }
  }