export interface CreateTutorRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  departmentId: number;
  hireDate: string; // ISO date string
  classes?: number[]; // Array of class IDs (optional)
  dateOfBirth?: string; // Optional
  qualification?: string; // Optional
  experience?: string; // Optional
  salary?: string; // Optional
  address?: string; // Optional
  emergencyContact?: string; // Optional
  emergencyPhone?: string; // Optional
}

export interface CreateTutorResponse {
  message: string;
  tutor: {
    id: number;
    tutorId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    department: string;
    departmentId: number;
    hireDate: string;
    status: string;
    rating: number;
    studentsCount: number;
    createdAt: string;
    user: {
      id: number;
      email: string;
      role: string;
      isActive: boolean;
      emailVerified: boolean;
      createdAt: string;
    };
    departmentRef: {
      id: number;
      name: string;
      code: string;
      description: string;
    };
  };
  defaultPassword: string;
  note: string;
}

export interface ApiError {
  error: string;
  required?: string[];
}

export class TutorService {
  private static baseUrl = "/api/tutors";

  /**
   * Creates a new tutor
   * @param tutorData - The tutor data to create
   * @returns Promise with the created tutor response
   */
  static async createTutor(
    tutorData: CreateTutorRequest
  ): Promise<CreateTutorResponse> {
    try {
      const response = await fetch(this.baseUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(tutorData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error("Error creating tutor:", error);
      throw error;
    }
  }
}
