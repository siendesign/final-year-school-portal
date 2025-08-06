import { addNewTutor, AddNewTutorInput } from "@/controllers/tutor.controller";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { PrismaClient } from '@/lib/generated/prisma';

const prisma = new PrismaClient();

// Validation schema
const CreateTutorSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(50, "First name too long"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(50, "Last name too long"),
  email: z.string().email("Invalid email format"),
  phone: z.string().optional(),
  department: z.string().optional(),
  hireDate: z
    .string()
    .datetime()
    .optional()
    .transform((date) => (date ? new Date(date) : undefined)),
  classes: z.array(z.number()).default([]), // Array of class IDs (optional)
  departmentId: z.number(),
});

// POST /api/tutors - Create new tutor
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    console.log("Received data for creating tutor:", body);
    

    // Validate request body
    const validationResult = CreateTutorSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid input data",
          errors: validationResult.error.errors,
        },
        { status: 400 }
      );
    }

    console.log("Creating tutor with data:", validationResult.data);
    

    const tutorData: AddNewTutorInput = validationResult.data;

    console.log(tutorData);
    

    // Create the tutor
    const result = await addNewTutor(tutorData);

    if (!result.success) {
      const statusCode =
        result.error === "EMAIL_EXISTS"
          ? 409
          : result.error === "INVALID_EMAIL"
          ? 400
          : 500;

      return NextResponse.json(result, { status: statusCode });
    }

   

    // Don't return the temporary password in the response for security
    const responseData = {
      ...result,
      tempPassword: undefined, // Remove from response
      message: `${result.message} Welcome email sent with login credentials.`,
    };

    return NextResponse.json(responseData, { status: 201 });
  } catch (error) {
    console.error("API Error - Create Tutor:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}


export async function GET(request: NextRequest) {
  try {
    // Fetch all tutors with related data
    const tutors = await prisma.tutor.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
            emailVerified: true,
            lastLogin: true,
            createdAt: true,
          }
        },
        departmentRef: {
          select: {
            id: true,
            name: true,
            code: true,
            description: true,
          }
        },
        classes: {
          select: {
            id: true,
            classCode: true,
            className: true,
            description: true,
            credits: true,
            capacity: true,
            enrolled: true,
            semester: true,
            year: true,
            startDate: true,
            endDate: true,
            schedule: true,
            location: true,
            status: true,
          }
        },
        students: {
          select: {
            student: {
              select: {
                id: true,
                studentId: true,
                firstName: true,
                lastName: true,
                email: true,
                status: true,
                year: true,
                semester: true,
                major: true,
              }
            },
            assignedAt: true,
            isActive: true,
            subject: true,
            notes: true,
          }
        },
        specializations: {
          select: {
            specialization: {
              select: {
                id: true,
                name: true,
                description: true,
              }
            },
            createdAt: true,
          }
        },
        subjects: {
          select: {
            subject: {
              select: {
                id: true,
                name: true,
                description: true,
                department: true,
              }
            },
            createdAt: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Return all tutors
    return NextResponse.json({
      success: true,
      data: tutors,
      count: tutors.length
    }, { status: 200 });

  } catch (error) {
    console.error('Error fetching tutors:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to fetch tutors data'
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}