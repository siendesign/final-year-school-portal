import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/lib/generated/prisma';

const prisma = new PrismaClient();

interface RegistrationData {
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth?: Date;
    gender?: string;
    address?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    emergencyContactRelation?: string;
    nationality?: string;
    year?: string;
    semester?: number;
    isInternational?: boolean;
    major?: string;
    minor?: string;
  };
  selectedProgram: string; // Department ID
  selectedCourses: string[]; // Array of class IDs
  userId: number;
}

export async function POST(request: NextRequest) {
  try {
    const body: RegistrationData = await request.json();
    
    // Validation
    if (!body.personalInfo || !body.selectedProgram || !body.selectedCourses || !body.userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (body.selectedCourses.length === 0) {
      return NextResponse.json(
        { error: 'At least one course must be selected' },
        { status: 400 }
      );
    }

    const { personalInfo, selectedProgram, selectedCourses, userId } = body;
    const classIds = selectedCourses.map(id => parseInt(id));
    const isInternational = Boolean(personalInfo.isInternational);

    // Use transaction to ensure all operations succeed or fail together
    const result = await prisma.$transaction(async (tx) => {
      // 1. Update user's email verification status
      await tx.user.update({
        where: { id: userId },
        data: {
          emailVerified: true,
          updatedAt: new Date()
        }
      });

      // 2. Check if student already exists for this user
      const existingStudent = await tx.student.findUnique({
        where: { userId }
      });

      let student;
      
      if (existingStudent) {
        // Update existing student
        student = await tx.student.update({
          where: { userId },
          data: {
            firstName: personalInfo.firstName,
            lastName: personalInfo.lastName,
            email: personalInfo.email,
            phone: personalInfo.phone,
            dateOfBirth: personalInfo.dateOfBirth ? new Date(personalInfo.dateOfBirth) : null,
            gender: personalInfo.gender,
            address: personalInfo.address ? 
              `${personalInfo.address}, ${personalInfo.city}, ${personalInfo.state} ${personalInfo.zipCode}`.trim() : 
              null,
            emergencyContact: personalInfo.emergencyContactName,
            emergencyPhone: personalInfo.emergencyContactPhone,
            nationality: personalInfo.nationality,
            year: personalInfo.year ? parseInt(personalInfo.year) : null,
            semester: personalInfo.semester,
            major: selectedProgram,
            minor: personalInfo.minor,
            isInternational: Boolean(personalInfo.isInternational) || false,
            guardianName: personalInfo.emergencyContactName,
            guardianPhone: personalInfo.emergencyContactPhone,
            status: 'ACTIVE',
            updatedAt: new Date()
          }
        });
      } else {
        // Generate unique student ID
        const studentCount = await tx.student.count();
        const studentId = `STU${(studentCount + 1).toString().padStart(6, '0')}`;

        // Create new student
        student = await tx.student.create({
          data: {
            studentId,
            firstName: personalInfo.firstName,
            lastName: personalInfo.lastName,
            email: personalInfo.email,
            phone: personalInfo.phone,
            dateOfBirth: personalInfo.dateOfBirth ? new Date(personalInfo.dateOfBirth) : null,
            gender: personalInfo.gender,
            address: personalInfo.address ? 
              `${personalInfo.address}, ${personalInfo.city}, ${personalInfo.state} ${personalInfo.zipCode}`.trim() : 
              null,
            emergencyContact: personalInfo.emergencyContactName,
            emergencyPhone: personalInfo.emergencyContactPhone,
            nationality: personalInfo.nationality,
            year: personalInfo.year ? parseInt(personalInfo.year) : null,
            semester: personalInfo.semester || 1,
            major: personalInfo.major,
            minor: personalInfo.minor,
            isInternational: Boolean(personalInfo.isInternational) || false,
            guardianName: personalInfo.emergencyContactName,
            guardianPhone: personalInfo.emergencyContactPhone,
            status: 'ACTIVE',
            userId,
            enrollmentDate: new Date()
          }
        });
      }

      // 2. Get current class enrollments to avoid duplicates
      const existingEnrollments = await tx.classStudent.findMany({
        where: { studentId: student.id },
        select: { classId: true }
      });
      
      const existingClassIds = existingEnrollments.map(e => e.classId);
      const newClassIds = classIds.filter(id => !existingClassIds.includes(id));

      if (newClassIds.length === 0) {
        return {
          student,
          message: 'Student updated successfully. No new course enrollments needed.',
          enrolledClasses: []
        };
      }

      // 3. Verify all classes exist and have capacity
      const classes = await tx.class.findMany({
        where: {
          id: { in: newClassIds },
        //   status: 'SCHEDULED' // Only allow enrollment in scheduled classes
        },
        select: {
          id: true,
          classCode: true,
          className: true,
          capacity: true,
          enrolled: true
        }
      });

      if (classes.length !== newClassIds.length) {
        const foundClassIds = classes.map(c => c.id);
        const missingClassIds = newClassIds.filter(id => !foundClassIds.includes(id));
        throw new Error(`Classes not found or not available for enrollment: ${missingClassIds.join(', ')}`);
      }

      // Check capacity for each class
      const overCapacityClasses = classes.filter(c => c.enrolled >= c.capacity);
      if (overCapacityClasses.length > 0) {
        throw new Error(
          `Classes at full capacity: ${overCapacityClasses.map(c => c.classCode).join(', ')}`
        );
      }

      // 4. Create class enrollments
      const enrollmentData = newClassIds.map(classId => ({
        classId,
        studentId: student.id,
        enrolledAt: new Date(),
        status: 'ENROLLED' as const
      }));

      await tx.classStudent.createMany({
        data: enrollmentData,
        // skipDuplicates: true
      });

      // 5. Update enrolled count for each class
      const classUpdatePromises = newClassIds.map(classId =>
        tx.class.update({
          where: { id: classId },
          data: {
            enrolled: {
              increment: 1
            }
          }
        })
      );

      await Promise.all(classUpdatePromises);

      // 6. Get the enrolled classes details for response
      const enrolledClasses = await tx.class.findMany({
        where: { id: { in: newClassIds } },
        include: {
          subject: {
            select: { name: true }
          },
          tutor: {
            select: { firstName: true, lastName: true }
          }
        }
      });

      return {
        student,
        enrolledClasses,
        message: 'Student registration completed successfully!'
      };
    });

    // Return success response
    return NextResponse.json({
      success: true,
      data: result,
      message: result.message
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('capacity') || error.message.includes('not found')) {
        return NextResponse.json(
          { error: error.message },
          { status: 400 }
        );
      }
      
      if (error.message.includes('Unique constraint')) {
        return NextResponse.json(
          { error: 'Email already exists for another student' },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}