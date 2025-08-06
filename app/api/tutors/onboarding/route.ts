// app/api/tutor/onboarding/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/lib/generated/prisma";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, tutorId, personalData, professionalData } = body;

    // Basic validation
    if (!tutorId || !personalData || !professionalData) {
      return NextResponse.json(
        { error: "Missing required data" },
        { status: 400 }
      );
    }

    const updateUser = await prisma.user.update({
      where: { id: userId },
      data: {
        emailVerified: true,
        updatedAt: new Date(),
      },
    });

    // Update tutor in database
    const updatedTutor = await prisma.tutor.update({
      where: { tutorId },
      data: {
        phone: personalData.phone,
        dateOfBirth: new Date(personalData.dateOfBirth),
        gender: personalData.gender,
        address: personalData.address,
        emergencyContact: personalData.emergencyContactName || "",
        emergencyPhone: personalData.emergencyContactPhone || "",
        qualification: professionalData.qualification,
        experience: professionalData.experience,
        department: professionalData.department,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      tutor: updatedTutor,
    });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}

// GET endpoint to fetch tutor data by userId
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    // Find tutor by userId
    const tutor = await prisma.tutor.findUnique({
      where: { userId: parseInt(userId) },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
        specializations: {
          include: {
            specialization: true,
          },
        },
        subjects: {
          include: {
            subject: true,
          },
        },
        departmentRef: true,
        classes: {
          include: {
            attendanceRecords: true,
            schedules: true,
            students: true
          },
        },
      },
    });

    if (!tutor) {
      return NextResponse.json({ error: "Tutor not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      tutor,
    });
  } catch (error) {
    console.error("Get tutor error:", error);
    return NextResponse.json(
      { error: "Failed to fetch tutor data" },
      { status: 500 }
    );
  }
}
