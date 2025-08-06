import { PrismaClient, StudentStatus } from "@/lib/generated/prisma";
import { NextRequest, NextResponse } from "next/server";

const prisma = new PrismaClient();

// Type definitions for student registration form data
interface StudentRegistrationData {
  // Basic Info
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

  // User Account Info (if linked)
  userAccount: {
    id: number;
    email: string;
    isActive: boolean;
    emailVerified: boolean;
  } | null;

  // Related Data Counts
  enrolledClassesCount: number;
  assignedTutorsCount: number;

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
// GET /api/students/[id]/registration - Fetch student registration data by student ID
export async function GET(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<StudentRegistrationData>>> {
  try {
    const { id } = await params;
    const studentId = parseInt(id);

    if (!studentId || isNaN(studentId)) {
      return NextResponse.json(
        { success: false, error: "Invalid student ID" },
        { status: 400 }
      );
    }

    // Fetch student with all registration-related data
    const student = await prisma.student.findUnique({
      where: { id: studentId },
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

        // Related user account
        user: {
          select: {
            id: true,
            email: true,
            isActive: true,
            emailVerified: true,
          },
        },

        // Count related records
        classes: {
          select: {
            classId: true,
          },
        },
        tutors: {
          select: {
            tutorId: true,
          },
        },
      },
    });

    if (!student) {
      return NextResponse.json(
        { success: false, error: "Student not found" },
        { status: 404 }
      );
    }

    // Format the response data
    const registrationData: StudentRegistrationData = {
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

      userAccount: student.user
        ? {
            id: student.user.id,
            email: student.user.email,
            isActive: student.user.isActive,
            emailVerified: student.user.emailVerified,
          }
        : null,

      enrolledClassesCount: student.classes.length,
      assignedTutorsCount: student.tutors.length,

      createdAt: student.createdAt.toISOString(),
      updatedAt: student.updatedAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: registrationData,
    });
  } catch (error) {
    console.error("Error fetching student registration data:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
