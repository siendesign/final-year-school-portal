interface AddTutorData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department?: string;
  departmentId: number;
  hireDate?: Date;
  classes?: number[]; // Array of class IDs (optional)
}
interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  data?: T;
  error?: string;
  details?: string[];
}
export async function addTutorApi(
  tutorData: AddTutorData
): Promise<ApiResponse> {
  try {

    console.log(tutorData);
    

    const response = await fetch("/api/tutors", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(tutorData),
    });

    const result = await response.json();

    console.log("API Response:", result);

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
      error: "Network error occurred while fetching tutors",
    };
  }
}


export async function fetchTutorsApi(){
  try {
    const response = await fetch("/api/tutors");

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return {
      success: true,
      data: data.data,
    };
  } catch (error) {
    console.error("API Error:", error);
    return {
      success: false,
      error: "Failed to fetch tutors",
    };
  }
}