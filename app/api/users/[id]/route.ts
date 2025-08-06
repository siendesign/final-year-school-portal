import { PrismaClient, UserRole } from '@/lib/generated/prisma';
import { NextRequest, NextResponse } from 'next/server';

const prisma = new PrismaClient();

// Type definitions
interface UserProfileData {
  firstName: string;
  lastName: string;
  email: string;
}

interface UserData {
  id: number;
  email: string;
  role: UserRole;
  isActive: boolean;
  firstName: string | null;
  lastName: string | null;
  profileEmail: string | null;
  emailVerified: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

interface RouteParams {
  params: { id: string };
}

// GET /api/users/[id] - Fetch user data by ID
export async function GET(
    request: NextRequest, 
    { params }: RouteParams
  ): Promise<NextResponse<ApiResponse<UserData>>> {
    try {
      const { id } = await params;
      const userId = parseInt(id);
  
      if (!userId || isNaN(userId)) {
        return NextResponse.json(
          { success: false, error: 'Invalid user ID' },
          { status: 400 }
        );
      }
  
      // Fetch user with their tutor or student profile
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
          emailVerified: true,
          tutor: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            }
          },
          student: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            }
          }
        }
      });
  
      if (!user) {
        return NextResponse.json(
          { success: false, error: 'User not found' },
          { status: 404 }
        );
      }
  
      // Format response based on user role
      const userData: UserData = {
        id: user.id,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        firstName: null,
        lastName: null,
        profileEmail: null,
        emailVerified: user.emailVerified ,
      };
  
      if (user.role === 'TUTOR' && user.tutor) {
        userData.firstName = user.tutor.firstName;
        userData.lastName = user.tutor.lastName;
        userData.profileEmail = user.tutor.email;
      } else if (user.role === 'STUDENT' && user.student) {
        userData.firstName = user.student.firstName;
        userData.lastName = user.student.lastName;
        userData.profileEmail = user.student.email;
      }
  
      return NextResponse.json({
        success: true,
        data: userData
      });
  
    } catch (error) {
      console.error('Error fetching user data:', error);
      return NextResponse.json(
        { success: false, error: 'Internal server error' },
        { status: 500 }
      );
    }
  }