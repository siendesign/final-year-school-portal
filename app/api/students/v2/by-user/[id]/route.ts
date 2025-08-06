// Fetch student data affiliated with a specific user by user ID

import { PrismaClient, StudentStatus, UserRole } from '@/lib/generated/prisma';
import { NextRequest, NextResponse } from 'next/server';

const prisma = new PrismaClient();

// Type definitions for student data response
interface StudentProfileData {
  // Student Basic Info
  id: number;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  dateOfBirth: string | null; // ISO string format
  
  // Academic Info
  enrollmentDate: string; // ISO string format
  status: StudentStatus;
  year: number | null;
  semester: number | null;
  major: string | null;
  minor: string | null;
  gpa: number | null;
  
  // Personal Info
  address: string | null;
  nationality: string | null;
  isInternational: boolean;
  
  // Emergency Contacts
  emergencyContact: string | null;
  emergencyPhone: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
  guardianEmail: string | null;
  
  // User Account Info
  userAccount: {
    id: number;
    email: string;
    role: UserRole;
    isActive: boolean;
    emailVerified: boolean;
    lastLogin: string | null;
  };
  
  // Academic Relations
  enrolledClasses: {
    id: number;
    classCode: string;
    className: string;
    credits: number;
    semester: string;
    year: number;
    status: string;
    midtermGrade: string | null;
    finalGrade: string | null;
    attendancePercentage: number | null;
    tutor: {
      id: number;
      firstName: string;
      lastName: string;
    } | null;
    subject: {
      id: number;
      name: string;
      department: string | null;
    };
  }[];
  
  // NEW: Schedule Information (optional for backward compatibility)
  schedule?: {
    id: number;
    classId: number | null;
    classCode: string | null;
    className: string | null;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    duration: number | null;
    location: string | null;
    isRecurring: boolean;
    tutorName: string | null;
  }[];
  
  // NEW: Weekly Schedule (organized by day) - optional for backward compatibility
  weeklySchedule?: {
    [key: string]: {
      id: number;
      classCode: string | null;
      className: string | null;
      startTime: string;
      endTime: string;
      location: string | null;
      tutorName: string | null;
    }[];
  };
  
  // Assigned Tutors
  assignedTutors: {
    id: number;
    tutorId: string;
    firstName: string;
    lastName: string;
    email: string;
    department: string;
    rating: number;
    subject: string | null;
    assignedAt: string;
    isActive: boolean;
    notes: string | null;
  }[];
  
  // Academic Statistics
  academicStats: {
    totalClassesEnrolled: number;
    completedClasses: number;
    activeClasses: number;
    droppedClasses: number;
    totalTutors: number;
    activeTutoringSessions: number;
    overallAttendanceRate: number | null;
    totalWeeklyHours?: number; // NEW: Total scheduled hours per week
  };
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

interface RouteParams {
  params: { id: string };
}

// Helper function to convert day number to day name
function getDayName(dayNumber: number): string {
  const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  return days[dayNumber] || 'UNKNOWN';
}

// Helper function to format time from Date to string (HH:MM)
function formatTime(time: Date): string {
  return time.toTimeString().slice(0, 5); // "HH:MM"
}

// Helper function to organize schedule by day of week
function organizeScheduleByDay(schedules: any[]) {
  const weeklySchedule: { [key: string]: any[] } = {
    MONDAY: [],
    TUESDAY: [],
    WEDNESDAY: [],
    THURSDAY: [],
    FRIDAY: [],
    SATURDAY: [],
    SUNDAY: []
  };

  schedules.forEach(schedule => {
    const dayName = getDayName(schedule.dayOfWeek);
    const startTime = formatTime(schedule.startTime);
    const endTime = formatTime(schedule.endTime);

    const daySchedule = {
      id: schedule.id,
      classCode: schedule.class?.classCode || null,
      className: schedule.class?.className || null,
      startTime,
      endTime,
      location: schedule.location,
      tutorName: schedule.tutor ? `${schedule.tutor.firstName} ${schedule.tutor.lastName}` : null
    };

    if (weeklySchedule[dayName]) {
      weeklySchedule[dayName].push(daySchedule);
    }
  });

  // Sort each day's schedule by start time
  Object.keys(weeklySchedule).forEach(day => {
    weeklySchedule[day].sort((a, b) => a.startTime.localeCompare(b.startTime));
  });

  return weeklySchedule;
}

// Helper function to calculate total weekly hours
function calculateWeeklyHours(schedules: any[]): number {
  let totalMinutes = 0;

  schedules.forEach(schedule => {
    const startTime = formatTime(schedule.startTime);
    const endTime = formatTime(schedule.endTime);
    
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    
    const startTotalMin = startHour * 60 + startMin;
    const endTotalMin = endHour * 60 + endMin;
    
    totalMinutes += (endTotalMin - startTotalMin);
  });

  return Math.round((totalMinutes / 60) * 100) / 100; // Round to 2 decimal places
}

// GET /api/users/[id]/student - Fetch student data by user ID
export async function GET(
  request: NextRequest, 
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<StudentProfileData>>> {
  try {
    const { id } = await params;
    const userId = parseInt(id);

    if (!userId || isNaN(userId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid user ID' },
        { status: 400 }
      );
    }

    // First, verify the user exists and has STUDENT role
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        emailVerified: true,
        lastLogin: true,
      }
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    if (user.role !== UserRole.STUDENT) {
      return NextResponse.json(
        { success: false, error: 'User is not a student' },
        { status: 403 }
      );
    }

    // Fetch student data with all related information
    const student = await prisma.student.findUnique({
      where: { userId: userId },
      select: {
        // Basic student info
        id: true,
        studentId: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        dateOfBirth: true,
        
        // Academic info
        enrollmentDate: true,
        status: true,
        year: true,
        semester: true,
        major: true,
        minor: true,
        gpa: true,
        
        // Personal info
        address: true,
        nationality: true,
        isInternational: true,
        
        // Emergency contacts
        emergencyContact: true,
        emergencyPhone: true,
        guardianName: true,
        guardianPhone: true,
        guardianEmail: true,
        
        // Timestamps
        createdAt: true,
        updatedAt: true,
        
        // Enrolled classes with detailed info
        classes: {
          select: {
            enrolledAt: true,
            midtermGrade: true,
            finalGrade: true,
            attendancePercentage: true,
            status: true,
            class: {
              select: {
                id: true,
                classCode: true,
                className: true,
                credits: true,
                semester: true,
                year: true,
                status: true,
                tutor: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                  }
                },
                subject: {
                  select: {
                    id: true,
                    name: true,
                    department: true,
                  }
                }
              }
            }
          }
        },
        
        // Assigned tutors with relationship details
        tutors: {
          select: {
            assignedAt: true,
            isActive: true,
            subject: true,
            notes: true,
            tutor: {
              select: {
                id: true,
                tutorId: true,
                firstName: true,
                lastName: true,
                email: true,
                department: true,
                rating: true,
              }
            }
          }
        },
        
        // Attendance records for statistics
        attendanceRecords: {
          select: {
            status: true,
            type: true,
            date: true,
          }
        }
      }
    });

    if (!student) {
      return NextResponse.json(
        { success: false, error: 'Student profile not found for this user' },
        { status: 404 }
      );
    }

    // NEW: Fetch schedule data for student's classes
    const schedules = await prisma.schedule.findMany({
      where: {
        class: {
          students: {
            some: {
              studentId: student.id
            }
          }
        }
      },
      select: {
        id: true,
        dayOfWeek: true,
        startTime: true,
        endTime: true,
        duration: true,
        location: true,
        isRecurring: true,
        tutor: {
          select: {
            firstName: true,
            lastName: true,
          }
        },
        class: {
          select: {
            id: true,
            classCode: true,
            className: true,
          }
        }
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { startTime: 'asc' }
      ]
    });

    // Calculate academic statistics
    const totalClasses = student.classes.length;
    const completedClasses = student.classes.filter(c => c.status === 'COMPLETED').length;
    const activeClasses = student.classes.filter(c => c.status === 'ENROLLED').length;
    const droppedClasses = student.classes.filter(c => c.status === 'DROPPED').length;
    const totalTutors = student.tutors.length;
    const activeTutoringSessions = student.tutors.filter(t => t.isActive).length;
    
    // Calculate overall attendance rate
    const attendanceRecords = student.attendanceRecords;
    const totalAttendance = attendanceRecords.length;
    const presentRecords = attendanceRecords.filter(a => a.status === 'PRESENT').length;
    const overallAttendanceRate = totalAttendance > 0 ? Math.round((presentRecords / totalAttendance) * 100) : null;

    // NEW: Calculate total weekly hours
    const totalWeeklyHours = calculateWeeklyHours(schedules);

    // NEW: Organize schedule by day
    const weeklySchedule = organizeScheduleByDay(schedules);

    // Format the response data
    const studentProfileData: StudentProfileData = {
      id: student.id,
      studentId: student.studentId,
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      phone: student.phone,
      dateOfBirth: student.dateOfBirth?.toISOString() || null,
      
      enrollmentDate: student.enrollmentDate.toISOString(),
      status: student.status,
      year: student.year,
      semester: student.semester,
      major: student.major,
      minor: student.minor,
      gpa: student.gpa,
      
      address: student.address,
      nationality: student.nationality,
      isInternational: student.isInternational,
      
      emergencyContact: student.emergencyContact,
      emergencyPhone: student.emergencyPhone,
      guardianName: student.guardianName,
      guardianPhone: student.guardianPhone,
      guardianEmail: student.guardianEmail,
      
      userAccount: {
        id: user.id,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        emailVerified: user.emailVerified,
        lastLogin: user.lastLogin?.toISOString() || null,
      },
      
      enrolledClasses: student.classes.map(classEnrollment => ({
        id: classEnrollment.class.id,
        classCode: classEnrollment.class.classCode,
        className: classEnrollment.class.className,
        credits: classEnrollment.class.credits,
        semester: classEnrollment.class.semester,
        year: classEnrollment.class.year,
        status: classEnrollment.class.status,
        midtermGrade: classEnrollment.midtermGrade,
        finalGrade: classEnrollment.finalGrade,
        attendancePercentage: classEnrollment.attendancePercentage,
        tutor: classEnrollment.class.tutor ? {
          id: classEnrollment.class.tutor.id,
          firstName: classEnrollment.class.tutor.firstName,
          lastName: classEnrollment.class.tutor.lastName,
        } : null,
        subject: {
          id: classEnrollment.class.subject.id,
          name: classEnrollment.class.subject.name,
          department: classEnrollment.class.subject.department,
        }
      })),
      
      // NEW: Schedule data
      schedule: schedules.map(schedule => ({
        id: schedule.id,
        classId: schedule.class?.id || null,
        classCode: schedule.class?.classCode || null,
        className: schedule.class?.className || null,
        dayOfWeek: getDayName(schedule.dayOfWeek),
        startTime: formatTime(schedule.startTime),
        endTime: formatTime(schedule.endTime),
        duration: schedule.duration,
        location: schedule.location,
        isRecurring: schedule.isRecurring,
        tutorName: schedule.tutor ? `${schedule.tutor.firstName} ${schedule.tutor.lastName}` : null,
      })),
      
      // NEW: Weekly schedule
      weeklySchedule,
      
      assignedTutors: student.tutors.map(tutorAssignment => ({
        id: tutorAssignment.tutor.id,
        tutorId: tutorAssignment.tutor.tutorId,
        firstName: tutorAssignment.tutor.firstName,
        lastName: tutorAssignment.tutor.lastName,
        email: tutorAssignment.tutor.email,
        department: tutorAssignment.tutor.department,
        rating: tutorAssignment.tutor.rating,
        subject: tutorAssignment.subject,
        assignedAt: tutorAssignment.assignedAt.toISOString(),
        isActive: tutorAssignment.isActive,
        notes: tutorAssignment.notes,
      })),
      
      academicStats: {
        totalClassesEnrolled: totalClasses,
        completedClasses,
        activeClasses,
        droppedClasses,
        totalTutors,
        activeTutoringSessions,
        overallAttendanceRate,
        totalWeeklyHours, // NEW: Added total weekly hours
      },
      
      createdAt: student.createdAt.toISOString(),
      updatedAt: student.updatedAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: studentProfileData
    });

  } catch (error) {
    console.error('Error fetching student data by user ID:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}