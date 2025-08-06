// types/api/tutors.ts

// Base types from Prisma schema
export type TutorStatus = 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED';
export type UserRole = 'STUDENT' | 'TUTOR' | 'ADMIN';
export type ClassStatus = 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'POSTPONED';
export type StudentStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED' | 'DROPPED' | 'SUSPENDED' | 'TRANSFERRED';

// User information included with tutor
export interface TutorUser {
  id: number;
  email: string;
  role: UserRole;
  isActive: boolean;
  emailVerified: boolean;
  lastLogin: string | null;
  createdAt: string;
}

// Department information
export interface TutorDepartment {
  id: number;
  name: string;
  code: string;
  description: string;
}

// Class information (matches API response)
export interface TutorClass {
  id: number;
  classCode: string;
  className: string;
  description: string;
  credits: number;
  capacity: number;
  enrolled: number;
  semester: string;
  year: number;
  startDate: string;
  endDate: string;
  schedule: string;
  location: string;
  status: ClassStatus;
}

// Student information in tutor-student relationship (matches API)
export interface TutorStudentInfo {
  id: number;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  status: StudentStatus;
  year: number;
  semester: number;
  major: string;
}

// Tutor-Student relationship (matches API response)
export interface TutorStudent {
  student: TutorStudentInfo;
  assignedAt: string;
  isActive: boolean;
  subject: string;
  notes: string;
}

// Specialization information (matches API response)
export interface SpecializationInfo {
  id: number;
  name: string;
  description: string;
}

// Tutor-Specialization relationship
export interface TutorSpecialization {
  specialization: SpecializationInfo;
  createdAt: string;
}

// Subject information (matches API response)
export interface SubjectInfo {
  id: number;
  name: string;
  description: string;
  department: string;
}

// Tutor-Subject relationship
export interface TutorSubject {
  subject: SubjectInfo;
  createdAt: string;
}

// Main Tutor data type (matches exact API response)
export interface Tutor {
  id: number;
  tutorId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  status: TutorStatus;
  hireDate: string;
  department: string;
  departmentId: number;
  qualification: string;
  experience: string;
  salary: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  rating: number;
  studentsCount: number;
  createdAt: string;
  updatedAt: string;
  
  // Related data (exactly as returned by API)
  user: TutorUser;
  departmentRef: TutorDepartment;
  classes: TutorClass[];
  students: TutorStudent[];
  specializations: TutorSpecialization[];
  subjects: TutorSubject[];
}

// API Response type for GET /api/tutors
export interface GetTutorsResponse {
  success: boolean;
  data: Tutor[];
  count: number;
}

// Error response type
export interface GetTutorsErrorResponse {
  success: boolean;
  error: string;
  message: string;
}

// Combined response type (success or error)
export type GetTutorsApiResponse = GetTutorsResponse | GetTutorsErrorResponse;

// Type guard to check if response is successful
export function isGetTutorsSuccess(response: GetTutorsApiResponse): response is GetTutorsResponse {
  return response.success === true;
}

// Type guard to check if response is an error
export function isGetTutorsError(response: GetTutorsApiResponse): response is GetTutorsErrorResponse {
  return response.success === false;
}

// Utility types for working with tutor data

// Tutor with computed properties
export interface TutorWithComputed extends Tutor {
  fullName: string;
  activeStudentsCount: number;
  activeClassesCount: number;
  specializationNames: string[];
  subjectNames: string[];
}

// Helper function to transform Tutor to TutorWithComputed
export function enrichTutorData(tutor: Tutor): TutorWithComputed {
  return {
    ...tutor,
    fullName: `${tutor.firstName} ${tutor.lastName}`,
    activeStudentsCount: tutor.students.filter(s => s.isActive).length,
    activeClassesCount: tutor.classes.filter(c => c.status === 'ACTIVE').length,
    specializationNames: tutor.specializations.map(s => s.specialization.name),
    subjectNames: tutor.subjects.map(s => s.subject.name),
  };
}

// Minimal tutor type for dropdowns/lists
export interface TutorSummary {
  id: number;
  tutorId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  department: string;
  status: TutorStatus;
  rating: number;
}

// Helper function to convert full Tutor to TutorSummary
export function tutorToSummary(tutor: Tutor): TutorSummary {
  return {
    id: tutor.id,
    tutorId: tutor.tutorId,
    firstName: tutor.firstName,
    lastName: tutor.lastName,
    fullName: `${tutor.firstName} ${tutor.lastName}`,
    email: tutor.email,
    department: tutor.department,
    status: tutor.status,
    rating: tutor.rating,
  };
}

// Statistics type for dashboard/summary views
export interface TutorStatistics {
  totalTutors: number;
  activeCount: number;
  inactiveCount: number;
  onLeaveCount: number;
  terminatedCount: number;
  averageRating: number;
  totalStudentsManaged: number;
  totalActiveClasses: number;
  departmentBreakdown: Record<string, number>;
}

// Helper function to calculate statistics from tutors array
export function calculateTutorStatistics(tutors: Tutor[]): TutorStatistics {
  const stats: TutorStatistics = {
    totalTutors: tutors.length,
    activeCount: 0,
    inactiveCount: 0,
    onLeaveCount: 0,
    terminatedCount: 0,
    averageRating: 0,
    totalStudentsManaged: 0,
    totalActiveClasses: 0,
    departmentBreakdown: {},
  };

  tutors.forEach(tutor => {
    // Status counts
    switch (tutor.status) {
      case 'ACTIVE':
        stats.activeCount++;
        break;
      case 'INACTIVE':
        stats.inactiveCount++;
        break;
      case 'ON_LEAVE':
        stats.onLeaveCount++;
        break;
      case 'TERMINATED':
        stats.terminatedCount++;
        break;
    }

    // Department breakdown
    if (tutor.department) {
      stats.departmentBreakdown[tutor.department] = 
        (stats.departmentBreakdown[tutor.department] || 0) + 1;
    }

    // Totals
    stats.totalStudentsManaged += tutor.studentsCount;
    stats.totalActiveClasses += tutor.classes.filter(c => c.status === 'ACTIVE').length;
  });

  // Calculate average rating
  if (tutors.length > 0) {
    const totalRating = tutors.reduce((sum, tutor) => sum + tutor.rating, 0);
    stats.averageRating = Math.round((totalRating / tutors.length) * 100) / 100;
  }

  return stats;
}

// Export all types for easy importing
// export type {
//   TutorStatus,
//   UserRole,
//   ClassStatus,
//   StudentStatus,
//   TutorUser,
//   TutorDepartment,
//   TutorClass,
//   TutorStudentInfo,
//   TutorStudent,
//   SpecializationInfo,
//   TutorSpecialization,
//   SubjectInfo,
//   TutorSubject,
//   Tutor,
//   GetTutorsResponse,
//   GetTutorsErrorResponse,
//   GetTutorsApiResponse,
//   TutorWithComputed,
//   TutorSummary,
//   TutorStatistics,
// };