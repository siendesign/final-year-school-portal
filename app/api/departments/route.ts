import { DepartmentStatus } from "./../../../lib/generated/prisma/index.d";
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/lib/generated/prisma";

const prisma = new PrismaClient();

// POST /api/departments - Create a new department
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      code,
      description,
      head,
      email,
      phone,
      location,
      established,
      status,
    } = body;

    // Validate required fields
    if (
      !name ||
      !code ||
      !description ||
      !head ||
      !email ||
      !phone ||
      !location ||
      !established
    ) {
      return NextResponse.json(
        { success: false, error: "All fields are required" },
        { status: 400 }
      );
    }

    // Check if department with same name or code already exists
    const existingDepartment = await prisma.department.findFirst({
      where: {
        OR: [{ name: name }, { code: code }, { email: email }],
      },
    });

    if (existingDepartment) {
      return NextResponse.json(
        {
          success: false,
          error: "Department with this name, code, or email already exists",
        },
        { status: 409 }
      );
    }

    const department = await prisma.department.create({
      data: {
        name,
        code,
        description,
        head,
        email,
        phone,
        location,
        established,
        status: status || "ACTIVE",
      },
      include: {
        _count: {
          select: {
            tutors: true,
            subjects: true,
          },
        },
      },
    });

    const transformedDepartment = {
      id: department.id,
      name: department.name,
      code: department.code,
      description: department.description,
      head: department.head,
      email: department.email,
      phone: department.phone,
      location: department.location,
      established: department.established,
      status: department.status,
      totalCourses: department._count.subjects,
      totalStudents: 0,
      createdAt: department.createdAt,
      updatedAt: department.updatedAt,
    };

    return NextResponse.json(
      {
        success: true,
        data: transformedDepartment,
        message: "Department created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating department:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create department" },
      { status: 500 }
    );
  }
}

// GET /api/departments - Get all departments
export async function GET(request: NextRequest) {
  try {
    const departments = await prisma.department.findMany({
      include: {
        _count: {
          select: {
            tutors: true,
            subjects: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Transform data to match frontend expectations
    const transformedDepartments = departments.map((dept) => ({
      id: dept.id,
      name: dept.name,
      code: dept.code,
      description: dept.description,
      head: dept.head,
      email: dept.email,
      phone: dept.phone,
      location: dept.location,
      established: dept.established,
      status: dept.status,
      totalCourses: dept._count.subjects,
      totalStudents: 0, // You might want to calculate this based on your needs
      createdAt: dept.createdAt,
      updatedAt: dept.updatedAt,
    }));

    return NextResponse.json({
      success: true,
      data: transformedDepartments,
    });
  } catch (error) {
    console.error("Error fetching departments:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch departments" },
      { status: 500 }
    );
  }
}

// PUT /api/departments - Update a department
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      id,
      name,
      code,
      description,
      head,
      email,
      phone,
      location,
      established,
      status,
    } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Department ID is required" },
        { status: 400 }
      );
    }

    // Check if department exists
    const existingDepartment = await prisma.department.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingDepartment) {
      return NextResponse.json(
        { success: false, error: "Department not found" },
        { status: 404 }
      );
    }

    // Check if another department has the same name, code, or email
    const duplicateDepartment = await prisma.department.findFirst({
      where: {
        AND: [
          { id: { not: parseInt(id) } },
          {
            OR: [{ name: name }, { code: code }, { email: email }],
          },
        ],
      },
    });

    if (duplicateDepartment) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Another department with this name, code, or email already exists",
        },
        { status: 409 }
      );
    }

    const department = await prisma.department.update({
      where: { id: parseInt(id) },
      data: {
        name,
        code,
        description,
        head,
        email,
        phone,
        location,
        established,
        status,
      },
      include: {
        _count: {
          select: {
            tutors: true,
            subjects: true,
          },
        },
      },
    });

    const transformedDepartment = {
      id: department.id,
      name: department.name,
      code: department.code,
      description: department.description,
      head: department.head,
      email: department.email,
      phone: department.phone,
      location: department.location,
      established: department.established,
      status: department.status,
      totalCourses: department._count.subjects,
      totalStudents: 0,
      createdAt: department.createdAt,
      updatedAt: department.updatedAt,
    };

    return NextResponse.json({
      success: true,
      data: transformedDepartment,
      message: "Department updated successfully",
    });
  } catch (error) {
    console.error("Error updating department:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update department" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Department ID is required" },
        { status: 400 }
      );
    }

    // Check if department exists
    const existingDepartment = await prisma.department.findUnique({
      where: { id: parseInt(id) },
      include: {
        _count: {
          select: {
            tutors: true,
            subjects: true,
          },
        },
      },
    });

    if (!existingDepartment) {
      return NextResponse.json(
        { success: false, error: "Department not found" },
        { status: 404 }
      );
    }

    // Check if department has associated tutors or subjects
    if (
      existingDepartment._count.tutors > 0 ||
      existingDepartment._count.subjects > 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Cannot delete department with associated tutors or subjects. Please reassign or remove them first.",
        },
        { status: 409 }
      );
    }

    await prisma.department.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({
      success: true,
      message: "Department deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting department:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete department" },
      { status: 500 }
    );
  }
}
