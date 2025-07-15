import bcrypt from "bcryptjs";
import { PrismaClient } from "./generated/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { UserRole } from "./generated/prisma";

const prisma = new PrismaClient();

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  emailVerified: boolean;
  tutor?: {
    id: number;
    firstName: string;
    lastName: string;
    status: string;
  } | null;
  student?: {
    id: number;
    firstName: string;
    lastName: string;
    status: string;
  } | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
}

class AuthService {
  private readonly SESSION_COOKIE_NAME = "session_token";
  private readonly SESSION_EXPIRES_IN = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  async verifyPassword(
    password: string,
    hashedPassword: string
  ): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  async generateSessionToken(): Promise<string> {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  async createSession(userId: number): Promise<string> {
    const token = await this.generateSessionToken();
    const expiresAt = new Date(Date.now() + this.SESSION_EXPIRES_IN);

    await prisma.session.create({
      data: {
        userId,
        token,
        expiresAt,
      },
    });

    return token;
  }

  async deleteSession(token: string): Promise<void> {
    await prisma.session.delete({
      where: { token },
    });
  }

  async getSessionUser(token: string): Promise<AuthUser | null> {
    const session = await prisma.session.findUnique({
      where: { token },
      include: {
        user: {
          include: {
            tutor: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                status: true,
              },
            },
            student: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                status: true,
              },
            },
          },
        },
      },
    });

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await this.deleteSession(token);
      }
      return null;
    }

    return {
      id: session.user.id,
      username: session.user.username,
      email: session.user.email,
      role: session.user.role,
      isActive: session.user.isActive,
      emailVerified: session.user.emailVerified,
      tutor: session.user.tutor,
      student: session.user.student,
    };
  }

  async login(credentials: LoginCredentials): Promise<AuthUser> {
    const { email, password } = credentials;

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        tutor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            status: true,
          },
        },
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            status: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error("Invalid email or password");
    }

    if (!user.isActive) {
      throw new Error("Account is deactivated");
    }

    const isValidPassword = await this.verifyPassword(password, user.password);
    if (!isValidPassword) {
      throw new Error("Invalid email or password");
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Create session
    const sessionToken = await this.createSession(user.id);

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set(this.SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: this.SESSION_EXPIRES_IN / 1000,
      path: "/",
    });

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      tutor: user.tutor,
      student: user.student,
    };
  }

  async logout(): Promise<void> {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(this.SESSION_COOKIE_NAME)?.value;

    if (sessionToken) {
      await this.deleteSession(sessionToken);
      cookieStore.delete(this.SESSION_COOKIE_NAME);
    }
  }

  async register(data: RegisterData): Promise<AuthUser> {
    const { username, email, password, role, firstName, lastName } = data;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      throw new Error("User with this email or username already exists");
    }

    // Hash password
    const hashedPassword = await this.hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        role,
      },
    });

    // Create associated tutor or student record if needed
    if (role === UserRole.TUTOR && firstName && lastName) {
      await prisma.tutor.create({
        data: {
          tutorId: `T${user.id.toString().padStart(6, "0")}`,
          firstName,
          lastName,
          email,
          phone: "", // Will be updated later
          dateOfBirth: new Date(), // Will be updated later
          hireDate: new Date(),
          department: "", // Will be updated later
          qualification: "", // Will be updated later
          experience: "", // Will be updated later
          salary: "", // Will be updated later
          address: "", // Will be updated later
          emergencyContact: "", // Will be updated later
          emergencyPhone: "", // Will be updated later
          userId: user.id,
        },
      });
    }

    if (role === UserRole.STUDENT && firstName && lastName) {
      await prisma.student.create({
        data: {
          studentId: `S${user.id.toString().padStart(6, "0")}`,
          firstName,
          lastName,
          email,
          userId: user.id,
          tutorId: 1, // Default tutor - you might want to handle this differently
        },
      });
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      tutor: null,
      student: null,
    };
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(this.SESSION_COOKIE_NAME)?.value;

    if (!sessionToken) {
      return null;
    }

    return this.getSessionUser(sessionToken);
  }

  async requireAuth(): Promise<AuthUser> {
    const user = await this.getCurrentUser();
    if (!user) {
      redirect("/login");
    }
    return user;
  }

  async requireRole(allowedRoles: UserRole[]): Promise<AuthUser> {
    const user = await this.requireAuth();
    if (!allowedRoles.includes(user.role)) {
      redirect("/unauthorized");
    }
    return user;
  }

  async cleanupExpiredSessions(): Promise<void> {
    await prisma.session.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  }
}

export const authService = new AuthService();

// Utility functions
export async function getCurrentUser(): Promise<AuthUser | null> {
  return authService.getCurrentUser();
}

export async function requireAuth(): Promise<AuthUser> {
  return authService.requireAuth();
}

export async function requireRole(allowedRoles: UserRole[]): Promise<AuthUser> {
  return authService.requireRole(allowedRoles);
}

export async function requireAdmin(): Promise<AuthUser> {
  return authService.requireRole([UserRole.ADMIN]);
}

export async function requireTutor(): Promise<AuthUser> {
  return authService.requireRole([UserRole.TUTOR, UserRole.ADMIN]);
}

export async function requireStudent(): Promise<AuthUser> {
  return authService.requireRole([UserRole.STUDENT, UserRole.ADMIN]);
}
