

interface AddStudentData {
  firstName: string;
  lastName: string;
  otherName?: string;
  email: string;
  phone?: string;
  password: string;
}

interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  data?: T;
  error?: string;
  details?: string[];
}

export async function addStudentApi(
  studentData: AddStudentData
): Promise<ApiResponse> {
  try {
    const response = await fetch("/api/students", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(studentData),
    });

    const result = await response.json();

    if (response.ok) {
      return {
        success: true,
        message: result.message,
        data: result.data,
      };
    } else {
      return {
        success: false,
        error: result.error,
        details: result.details,
      };
    }
  } catch (error) {
    console.error("API Error:", error);
    return {
      success: false,
      error: "Network error occurred while adding student",
    };
  }
}

export async function getAvailableTutorsApi(): Promise<ApiResponse> {
    
  try {
    const response = await fetch("/api/students?type=tutors");
    const result = await response.json();

    if (response.ok) {
      return {
        success: true,
        data: result.data,
      };
    } else {
      return {
        success: false,
        error: result.error || "Failed to fetch tutors",
      };
    }
  } catch (error) {
    console.error("API Error:", error);
    return {
      success: false,
      error: "Network error occurred while fetching tutors",
    };
  }
}

export async function getStudents() {
  try {

    const isServer = typeof window === "undefined";
    const baseUrl = isServer
    ? process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
    : "";

    const response = await fetch(`${baseUrl}/api/students`);
    const result = await response.json();

    console.log("API Response:", result);
    
    
    if (response.ok) {
      return {
        success: true,
        data: result.data,
      };
    } else {
      return {
        success: false,
        error: result.error || "Failed to fetch students",
      };
    }
  } catch (error) {
    console.error("API Error:", error);
    return {
      success: false,
      error: "Network error occurred while fetching students",
    };
  }
}
