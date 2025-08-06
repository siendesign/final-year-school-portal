import { PrismaClient } from "@/lib/generated/prisma";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export interface AddNewTutorInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department?: string;
  departmentId: number;
  hireDate?: Date;
  classes: number[]; // Array of class IDs (optional)
}

interface AddNewTutorResponse {
  success: boolean;
  tutorId?: string;
  userId?: number;
  tempPassword?: string;
  message: string;
  error?: string;
}
/**
 * Creates a new tutor with minimal required information
 * The tutor will need to login with the temporary password and complete their profile
 */

export async function addNewTutor(
  input: AddNewTutorInput
): Promise<AddNewTutorResponse> {
  try {
    // Validate required fields
    if (!input.firstName || !input.lastName || !input.email) {
      return {
        success: false,
        message: "First name, last name, and email are required",
        error: "MISSING_REQUIRED_FIELDS",
      };
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(input.email)) {
      return {
        success: false,
        message: "Invalid email format",
        error: "INVALID_EMAIL",
      };
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existingUser) {
      return {
        success: false,
        message: "A user with this email already exists",
        error: "EMAIL_EXISTS",
      };
    }

    // Generate temporary password
    const tempPassword = "Tutor@123";
    const hashedPassword = await bcrypt.hash(tempPassword, 12);

    // Generate unique tutor ID
    const tutorId = await generateTutorId(input.firstName, input.lastName);

    // Create user and tutor in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create User record
      const user = await tx.user.create({
        data: {
          email: input.email,
          password: hashedPassword,
          role: "TUTOR",
          isActive: true,
          emailVerified: false, // Will need to verify email
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      // Create Tutor record with minimal information
      const tutor = await tx.tutor.create({
        data: {
          tutorId: tutorId,
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone || "", // Default empty string if not provided
          dateOfBirth: new Date("1990-01-01"), // Placeholder date - to be updated by tutor
          status: "ACTIVE",
          hireDate: input.hireDate || new Date(),
          department: input.department || "TBD", // To Be Determined
          qualification: "TBD", // To be filled by tutor
          experience: "TBD", // To be filled by tutor
          salary: "TBD", // To be filled by admin/HR
          address: "TBD", // To be filled by tutor
          emergencyContact: "TBD", // To be filled by tutor
          emergencyPhone: "TBD", // To be filled by tutor
          rating: 0.0,
          studentsCount: 0,
          departmentId: input.departmentId,
          userId: user.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      // If classes are provided, assign tutor to those classes
      if (input.classes && input.classes.length > 0) {
        // First, validate that all classes exist
        const existingClasses = await tx.class.findMany({
          where: {
            id: { in: input.classes },
          },
          select: { id: true, className: true, classCode: true },
        });

        if (existingClasses.length !== input.classes.length) {
          const foundIds = existingClasses.map((c) => c.id);
          const missingIds = input.classes.filter(
            (id) => !foundIds.includes(id)
          );
          throw new Error(`Classes not found: ${missingIds.join(", ")}`);
        }

        // Assign tutor to the classes
        await tx.class.updateMany({
          where: {
            id: { in: input.classes },
          },
          data: {
            tutorId: tutor.id,
          },
        });
      }
      return { user, tutor };
    });

    // Log the creation (you might want to add proper logging here)
    console.log(
      `New tutor created: ${result.tutor.tutorId} - ${result.tutor.firstName} ${result.tutor.lastName}`
    );

    return {
      success: true,
      tutorId: result.tutor.tutorId,
      userId: result.user.id,
      tempPassword: tempPassword, // Return this securely - consider sending via email instead
      message: `Tutor account created successfully. Temporary password generated. The tutor should login and complete their profile.`,
    };
  } catch (error) {
    console.error("Error creating new tutor:", error);

    // Handle specific Prisma errors
    if (error instanceof Error) {
      if (error.message.includes("Unique constraint failed")) {
        return {
          success: false,
          message: "A tutor with this information already exists",
          error: "DUPLICATE_ENTRY",
        };
      }
    }

    return {
      success: false,
      message: "An unexpected error occurred while creating the tutor account",
      error: "INTERNAL_ERROR",
    };
  }
}

function generateTutorId(firstName: string, lastName: string): string {
  const year = new Date().getFullYear();
  const initials = `${firstName[0]}${lastName[0]}`.toUpperCase();
  const randomNumber = Math.floor(10000 + Math.random() * 90000); // 5-digit random number

  return `TUT-${year}-${initials}${randomNumber}`;
}
