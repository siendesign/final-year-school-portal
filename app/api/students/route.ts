import { schema } from "./../../../components/data-table";
import { NextRequest, NextResponse } from "next/server";
import {
  addStudent,
  getAllStudents,
  getAvailableTutors,
} from "@/controllers/student.controller";

// Validation function for adding a student
function validateStudentData(data: any) {
  const errors: string[] = [];

  if (
    !data.firstName ||
    typeof data.firstName !== "string" ||
    data.firstName.trim().length === 0
  ) {
    errors.push("First name is required");
  }

  if (
    !data.lastName ||
    typeof data.lastName !== "string" ||
    data.lastName.trim().length === 0
  ) {
    errors.push("Last name is required");
  }

  if (!data.email || typeof data.email !== "string") {
    errors.push("Email is required");
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      errors.push("Invalid email address");
    }
  }

  if (
    !data.password ||
    typeof data.password !== "string" ||
    data.password.length < 6
  ) {
    errors.push("Password must be at least 6 characters");
  }

  if (data.guardianEmail && data.guardianEmail.trim() !== "") {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.guardianEmail)) {
      errors.push("Invalid guardian email address");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// POST - Add a new student
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate the request data
    const validation = validateStudentData(body);

    if (!validation.isValid) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validation.errors,
        },
        { status: 400 }
      );
    }

    // Prepare data for the controller
    const studentData = {
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      otherName: body.otherName?.trim() || undefined,
      email: body.email.trim(),
      phone: body.phone?.trim() || undefined,
      password: body.password,
      dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
      year: body.year ? parseInt(body.year) : undefined,
      semester: body.semester ? parseInt(body.semester) : undefined,
      major: body.major?.trim() || undefined,
      minor: body.minor?.trim() || undefined,
      emergencyContact: body.emergencyContact?.trim() || undefined,
      emergencyPhone: body.emergencyPhone?.trim() || undefined,
      address: body.address?.trim() || undefined,
      guardianName: body.guardianName?.trim() || undefined,
      guardianPhone: body.guardianPhone?.trim() || undefined,
      guardianEmail: body.guardianEmail?.trim() || undefined,
      nationality: body.nationality?.trim() || undefined,
      isInternational: Boolean(body.isInternational),
    };

    // Add the student using the controller
    const result = await addStudent(studentData);

    if (result.success) {
      return NextResponse.json(
        {
          message: result.message,
          data: result.data,
        },
        { status: 201 }
      );
    } else {
      return NextResponse.json(
        {
          error: result.error,
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("API Error adding student:", error);

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      { status: 500 }
    );
  }
}

// GET - Get all students or available tutors
export async function GET(request: NextRequest) {
  try {
    console.log("api route.ts GET called");

    // const { searchParams } = new URL(request.url);
    // const type = searchParams.get("type");

    // if (type && type === "tutors") {
    //   // Get available tutors for dropdown
    //   const tutors = await getAvailableTutors();
    //   return NextResponse.json({ data: tutors });
    // }

    // Default: return students (you can implement this later)

    const students = await getAllStudents();

    console.log(students);

    return NextResponse.json({ data: students });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
