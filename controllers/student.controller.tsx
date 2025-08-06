import { PrismaClient } from "@/lib/generated/prisma";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

interface AddStudentData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  // Optional fields that can be added later
  dateOfBirth?: Date;
  year?: number;
  semester?: number;
  major?: string;
  minor?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  address?: string;
  guardianName?: string;
  guardianPhone?: string;
  guardianEmail?: string;
  nationality?: string;
  isInternational?: boolean;
}

export interface StudentWithDetails {
  id: number;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  dateOfBirth: string | null;
  grade: string;
  status: string;
  enrollmentDate: string;
  guardian: string;
  guardianPhone: string | null;
  address: string | null;
  subjects: string[];
  year: number | null;
  semester: number | null;
  major: string | null;
  minor: string | null;
  tutors?: {
    firstName: string;
    lastName: string;
    department: string;
  } | null;
}

function generateStudentId(firstName: string, lastName: string): string {
  const year = new Date().getFullYear();
  const initials = `${firstName[0]}${lastName[0]}`.toUpperCase();
  const randomNumber = Math.floor(10000 + Math.random() * 90000); // 5-digit random number

  return `STU-${year}-${initials}${randomNumber}`;
}

export async function addStudent(data: AddStudentData) {
  try {
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error("A user with this email already exists");
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(data.password, 12);

    // Generate unique studentId
    const studentCount = await prisma.student.count();
    // const studentId = `STU${String(studentCount + 1).padStart(4, "0")}`;
    const studentId = generateStudentId(data.firstName, data.lastName);

    // Create user and student in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the user first
      const user = await tx.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          role: "STUDENT",
          isActive: true,
          emailVerified: false,
        },
      });

      // Create the student record
      const student = await tx.student.create({
        data: {
          studentId,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
          dateOfBirth: data.dateOfBirth,
          year: data.year,
          semester: data.semester,
          major: data.major,
          minor: data.minor,
          emergencyContact: data.emergencyContact,
          emergencyPhone: data.emergencyPhone,
          address: data.address,
          guardianName: data.guardianName,
          guardianPhone: data.guardianPhone,
          guardianEmail: data.guardianEmail,
          nationality: data.nationality,
          isInternational: data.isInternational || false,
          status: "INACTIVE",
          userId: user.id,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
              isActive: true,
            },
          },
        },
      });

      return student;
    });

    return {
      success: true,
      data: result,
      message: "Student added successfully",
    };
  } catch (error) {
    console.error("Error adding student:", error);

    if (error instanceof Error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: false,
      error: "An unexpected error occurred while adding the student",
    };
  }
}

// Helper function to get available tutors for the dropdown
export async function getAvailableTutors() {
  try {
    const tutors = await prisma.tutor.findMany({
      where: {
        status: "ACTIVE",
      },
      select: {
        id: true,
        tutorId: true,
        firstName: true,
        lastName: true,
        email: true,
        department: true,
        studentsCount: true,
      },
      orderBy: {
        studentsCount: "asc", // Order by student count to help with load balancing
      },
    });

    return tutors.map((tutor) => ({
      value: tutor.id.toString(),
      label: `${tutor.firstName} ${tutor.lastName} (${tutor.department}) - ${tutor.studentsCount} students`,
      tutorId: tutor.tutorId,
      department: tutor.department,
    }));
  } catch (error) {
    console.error("Error fetching tutors:", error);
    return [];
  }
}

// Usage example in your API route or server action
export async function handleAddStudent(formData: FormData) {
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const email = formData.get("email") as string;
  const phone = formData.get("phone") as string;
  const password = (formData.get("password") as string) || "student@123";

  const result = await addStudent({
    firstName,
    lastName,
    email,
    phone,
    password,
  });

  return result;
}

export async function getAllStudents(): Promise<StudentWithDetails[]> {
  try {
    const students = await prisma.student.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            isActive: true,
          },
        },
        tutors: {
          include: {
            tutor: {
              select: {
                firstName: true,
                lastName: true,
                department: true,
              },
            },
          },
        },
        classes: {
          include: {
            class: {
              include: {
                subject: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return students.map((student) => ({
      id: student.id,
      studentId: student.studentId,
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      phone: student.phone || "",
      dateOfBirth: student.dateOfBirth
        ? student.dateOfBirth.toISOString().split("T")[0]
        : null,
      grade: student.year ? `${student.year}` : "N/A",
      status:
        student.status === "ACTIVE"
          ? "Active"
          : student.status === "INACTIVE"
          ? "Inactive"
          : student.status === "GRADUATED"
          ? "Graduated"
          : student.status === "DROPPED"
          ? "Dropped"
          : student.status === "SUSPENDED"
          ? "Suspended"
          : "Transferred",
      enrollmentDate: student.enrollmentDate.toISOString().split("T")[0],
      guardian: student.guardianName || "N/A",
      guardianPhone: student.guardianPhone,
      address: student.address,
      subjects: student.classes.map(
        (classStudent) => classStudent.class.subject.name
      ),
      year: student.year,
      semester: student.semester,
      major: student.major,
      minor: student.minor,
      tutor: student.tutors.map((t) => t.tutor),
    }));
  } catch (error) {
    console.error("Error fetching students:", error);
    throw new Error("Failed to fetch students");
  }
}
