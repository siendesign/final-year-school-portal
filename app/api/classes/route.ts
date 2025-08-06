import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/lib/generated/prisma";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
    try {
      const classes = await prisma.class.findMany({
        include: {
          tutor: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        //   subject: {
        //     select: {
        //       id: true,
        //       name: true,
        //       description: true,
        //     },
        //   },
          department: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          students: {
            include: {
              student: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
          schedules:true,
          _count: {
            select: {
              students: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
  
      return NextResponse.json({
        success: true,
        data: classes,
        total: classes.length,
      });
  
    } catch (error) {
      console.error('Fetch classes error:', error);
      return NextResponse.json(
        { error: "Failed to fetch classes" },
        { status: 500 }
      );
    }
  }
  