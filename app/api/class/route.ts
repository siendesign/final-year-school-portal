// app/api/courses/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/lib/generated/prisma";

const prisma = new PrismaClient();

// GET - Fetch all courses/classes
export async function GET() {
  try {
    const courses = await prisma.class.findMany({
      include: {
        subject: {
          include: {
            departmentRef: true,
          },
        },
        tutor: true,
        students: {
          include: {
            student: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Transform the data to match the frontend interface
    const transformedCourses = courses.map((course) => ({
      id: course.id,
      code: course.classCode,
      name: course.className,
      department:
        course.subject.departmentRef?.name ||
        course.subject.department ||
        "Unknown",
      departmentId: course.subject.departmentId,
      credits: course.credits,
      duration: `${course.startDate.toLocaleDateString()} - ${
        course.endDate?.toLocaleDateString() || "Ongoing"
      }`,
      level: "Undergraduate", // You may want to add this field to your schema
      description: course.description || "",
      prerequisites:
        course.prerequisites?.split(",").map((p) => p.trim()) || [],
      instructor: `${course.tutor?.firstName} ${course.tutor?.lastName}`,
      schedule: course.schedule,
      room: course.location || "",
      capacity: course.capacity,
      enrolled: course.enrolled,
      status: course.status === "ACTIVE" ? "ACTIVE" : "SCHEDULED",
      semester: course.semester,
    }));

    return NextResponse.json({ courses: transformedCourses });
  } catch (error) {
    console.error("Error fetching courses:", error);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}

// POST - Create a new course/class
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      code,
      name,
      departmentId,
      credits,
      duration,
      level,
      description,
      prerequisites,
      instructor,
      schedule,
      room,
      capacity,
      semester,
      status,
    } = body;

    // Validate required fields
    if (!code || !name || !departmentId || !instructor || !schedule) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Find or create subject
    let subject = await prisma.subject.findFirst({
      where: {
        name: name,
        departmentId: parseInt(departmentId),
      },
    });

    if (!subject) {
      subject = await prisma.subject.create({
        data: {
          name: name,
          description: description,
          departmentId: parseInt(departmentId),
        },
      });
    }

    // Find tutor by name (you might want to use ID instead)
    const tutorNames = instructor.split(" ");
    const firstName = tutorNames[0];
    const lastName = tutorNames.slice(1).join(" ");

    // const tutor = await prisma.tutor.findFirst({
    //   where: {
    //     firstName: firstName,
    //     lastName: lastName
    //   }
    // })

    // if (!tutor) {
    //   return NextResponse.json(
    //     { error: 'Instructor not found' },
    //     { status: 400 }
    //   )
    // }

    // Parse duration to get start and end dates
    const currentYear = new Date().getFullYear();
    const startDate = new Date(); // You might want to parse this from duration
    const endDate = new Date();
    endDate.setMonth(startDate.getMonth() + 4); // Assuming 4 months duration

    // Create the course/class
    const newCourse = await prisma.class.create({
      data: {
        classCode: code,
        className: name,
        description: description,
        credits: parseInt(credits),
        capacity: parseInt(capacity),
        enrolled: 0,
        semester: semester,
        year: currentYear,
        startDate: startDate,
        endDate: endDate,
        schedule: schedule,
        location: room,
        prerequisites: prerequisites?.join(", ") || null,
        status: status === "Active" ? "ACTIVE" : "SCHEDULED",
        tutorId: 1,
        subjectId: subject.id,
        departmentId: parseInt(departmentId),
      },
      include: {
        subject: {
          include: {
            departmentRef: true,
          },
        },
        tutor: true,
      },
    });

    // Transform response
    const response = {
      id: newCourse.id,
      code: newCourse.classCode,
      name: newCourse.className,
      department: newCourse.subject.departmentRef?.name || "Unknown",
      departmentId: newCourse.subject.departmentId,
      credits: newCourse.credits,
      duration: `${newCourse.startDate.toLocaleDateString()} - ${
        newCourse.endDate?.toLocaleDateString() || "Ongoing"
      }`,
      level: level,
      description: newCourse.description || "",
      prerequisites:
        newCourse.prerequisites?.split(",").map((p) => p.trim()) || [],
      instructor: `${newCourse.tutor?.firstName} ${newCourse.tutor?.lastName}`,
      schedule: newCourse.schedule,
      room: newCourse.location || "",
      capacity: newCourse.capacity,
      enrolled: newCourse.enrolled,
      status: newCourse.status === "ACTIVE" ? "Active" : "Inactive",
      semester: newCourse.semester,
    };

    return NextResponse.json({ course: response }, { status: 201 });
  } catch (error) {
    console.error("Error creating course:", error);
    return NextResponse.json(
      { error: "Failed to create course" },
      { status: 500 }
    );
  }
}

// PUT - Update course
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      id,
      code,
      name,
      departmentId,
      credits,
      duration,
      level,
      description,
      prerequisites,
      instructor,
      schedule,
      room,
      capacity,
      semester,
      status,
    } = body;

    console.log("Updating course with ID:", id);

    console.log("Request body:", body);

    // Check if course exists
    const existingCourse = await prisma.class.findUnique({
      where: { id: id },
    });

    if (!existingCourse) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Find or create subject
    // let subject = await prisma.subject.findFirst({
    //   where: {
    //     name: name,
    //     departmentId: parseInt(departmentId),
    //   },
    // });

    // if (!subject) {
    //   subject = await prisma.subject.create({
    //     data: {
    //       name: name,
    //       description: description,
    //       departmentId: parseInt(departmentId),
    //     },
    //   });
    // }

    // Find tutor
    // const tutorNames = instructor.split(" ");
    // const firstName = tutorNames[0];
    // const lastName = tutorNames.slice(1).join(" ");

    // const tutor = await prisma.tutor.findFirst({
    //   where: {
    //     firstName: firstName,
    //     lastName: lastName,
    //   },
    // });

    // if (!tutor) {
    //   return NextResponse.json(
    //     { error: "Instructor not found" },
    //     { status: 400 }
    //   );
    // }

    // Update the course
    const updatedCourse = await prisma.class.update({
      where: { id: id },
      data: {
        classCode: code,
        className: name,
        description: description,
        credits: parseInt(credits),
        capacity: parseInt(capacity),
        schedule: schedule,
        location: room,
        prerequisites: prerequisites?.join(", ") || null,
        status: status,
        semester: semester,
        tutorId: 1,
        subjectId: 1,
      },
      include: {
        subject: {
          include: {
            departmentRef: true,
          },
        },
        tutor: true,
      },
    });

    console.log("Updated course:", updatedCourse);

    // Transform response
    const response = {
      id: updatedCourse.id,
      code: updatedCourse.classCode,
      name: updatedCourse.className,
      department: updatedCourse.subject.departmentRef?.name || "Unknown",
      departmentId: updatedCourse.subject.departmentId,
      credits: updatedCourse.credits,
      duration: `${updatedCourse.startDate.toLocaleDateString()} - ${
        updatedCourse.endDate?.toLocaleDateString() || "Ongoing"
      }`,
      level: level,
      description: updatedCourse.description || "",
      prerequisites:
        updatedCourse.prerequisites?.split(",").map((p) => p.trim()) || [],
      instructor: `${updatedCourse?.tutor?.firstName} ${updatedCourse?.tutor?.lastName}`,
      schedule: updatedCourse.schedule,
      room: updatedCourse.location || "",
      capacity: updatedCourse.capacity,
      enrolled: updatedCourse.enrolled,
      status: updatedCourse.status === "ACTIVE" ? "ACTIVE" : "SCHEDULED",
      semester: updatedCourse.semester,
    };

    console.log("Updated course response:", response);

    return NextResponse.json({ course: response });
  } catch (error) {
    console.error("Error updating course:", error);
    return NextResponse.json(
      { error: "Failed to update course" },
      { status: 500 }
    );
  }
}

// DELETE - Delete course
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const courseId = body.id;

    // Check if course exists
    const existingCourse = await prisma.class.findUnique({
      where: { id: courseId },
    });

    if (!existingCourse) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Delete the course (this will cascade delete related records)
    await prisma.class.delete({
      where: { id: courseId },
    });

    return NextResponse.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("Error deleting course:", error);
    return NextResponse.json(
      { error: "Failed to delete course" },
      { status: 500 }
    );
  }
}
