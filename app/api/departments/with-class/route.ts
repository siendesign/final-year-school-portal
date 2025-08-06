import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/lib/generated/prisma';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeClasses = searchParams.get('includeClasses') === 'true';
    const includeSubjects = searchParams.get('includeSubjects') === 'true';
    const status = searchParams.get('status') || 'ACTIVE';

    // Base query with conditional includes
    const departments = await prisma.department.findMany({
      where: {
        status: status as any,
      },
      select: {
        id: true,
        name: true,
        code: true,
        description: true,
        head: true,
        email: true,
        phone: true,
        location: true,
        established: true,
        status: true,
        ...(includeClasses && {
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
              status: true,
              subject: {
                select: {
                  id: true,
                  name: true,
                }
              }
            },
            where: {
              status: {
                in: ['SCHEDULED', 'ACTIVE']
              }
            },
            orderBy: [
              { year: 'desc' },
              { semester: 'asc' },
              { classCode: 'asc' }
            ]
          }
        }),
        ...(includeSubjects && {
          subjects: {
            select: {
              id: true,
              name: true,
              description: true,
              department: true,
            },
            orderBy: {
              name: 'asc'
            }
          }
        })
      },
      orderBy: {
        name: 'asc'
      }
    });

    // Transform data for select field usage
    const transformedData = departments.map(dept => ({
      value: dept.id,
      label: `${dept.name} (${dept.code})`,
      code: dept.code,
      name: dept.name,
      description: dept.description,
      head: dept.head,
      email: dept.email,
      phone: dept.phone,
      location: dept.location,
      established: dept.established,
      status: dept.status,
      ...(includeClasses && {
        classes: dept.classes?.map(cls => ({
          value: cls.id,
          label: `${cls.classCode} - ${cls.className}`,
          classCode: cls.classCode,
          className: cls.className,
          description: cls.description,
          credits: cls.credits,
          capacity: cls.capacity,
          enrolled: cls.enrolled,
          semester: cls.semester,
          year: cls.year,
          status: cls.status,
          subject: cls.subjectId
        })) || []
      }),
      ...(includeSubjects && {
        subjects: dept.subjects?.map(subj => ({
          value: subj.id,
          label: subj.name,
          name: subj.name,
          description: subj.description,
          department: subj.department
        })) || []
      })
    }));

    // Also provide a flattened version for easier consumption
    const response = {
      departments: transformedData,
      // Flattened arrays for direct use in select components
      ...(includeClasses && {
        allClasses: transformedData.flatMap(dept => 
          dept.classes?.map(cls => ({
            ...cls,
            departmentId: dept.value,
            departmentName: dept.name,
            departmentCode: dept.code
          })) || []
        )
      }),
      ...(includeSubjects && {
        allSubjects: transformedData.flatMap(dept => 
          dept.subjects?.map(subj => ({
            ...subj,
            departmentId: dept.value,
            departmentName: dept.name,
            departmentCode: dept.code
          })) || []
        )
      }),
      meta: {
        total: departments.length,
        timestamp: new Date().toISOString()
      }
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error fetching departments:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch departments',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}