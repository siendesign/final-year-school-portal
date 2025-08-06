// app/api/grades/update/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/lib/generated/prisma";

const prisma = new PrismaClient();

interface UpdateGradeRequest {
  classId: number;
  studentId: number;
  midtermGrade: number;
  finalGrade: string;
}

export async function PUT(request: NextRequest) {
  try {
    const body: UpdateGradeRequest = await request.json();
    const { classId, studentId, midtermGrade, finalGrade } = body;

    const updateData = { midtermGrade: String(midtermGrade), finalGrade: finalGrade };

    const result = await prisma.classStudent.update({
      where: {
        classId_studentId: {
          classId,
          studentId,
        },
      },
      data: updateData,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update grade" },
      { status: 500 }
    );
  }
}
