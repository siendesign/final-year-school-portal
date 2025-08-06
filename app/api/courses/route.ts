import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/lib/generated/prisma";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    console.log("POST /api/courses body:", body);

    const classData = {
      classCode: body.code,
      className: body.name,
      description: body.description,
      credits: body.credits,
      capacity: body.capacity || 0,
      enrolled: body.enrolled || 0,
      semester: body.semester || "",
      year: body.year || new Date().getFullYear(),
      startDate: "",
      endDate: "",
      schedule: "",
      location: "",
      prerequisites: "",
      status: body.status || "ACTIVE",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const subjectData = {
      name: body.name,
      description: body.description,
      department: body.department,
      departmentId: body.departmentId ? parseInt(body.departmentId) : null,
    };

    const newSubject = await prisma.subject.create({
        data: subjectData,
        include: {
          departmentRef: true,
        },
      })
  

      return NextResponse.json({
        success: true,
        data: newSubject,
        message: 'Course created successfully',
      })
  } catch (error) {
    console.error("Error in POST /api/courses:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
