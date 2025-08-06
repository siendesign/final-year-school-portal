"use server";

export interface createCourseData {
  code: string;
  name: string;
  description: string;
  departmentId: number;
  department: string;
  credits: number;
  duration: string;
  level: string;
  prerequisites?: string[];
  instructor?: string;
  schedule?: string;
  room?: string;
  capacity?: number;
  enrolled: number;
  status: string;
  semester?: string;
}

export interface updateCourseData extends createCourseData {
  id: number;
}

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

export async function createCourse(
  data: createCourseData
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const response = await fetch(`${BASE_URL}/api/courses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.error || "Failed to create course",
      };
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error creating course:", error);
    return {
      success: false,
      error: "Network error occurred while creating course",
    };
  }
}

export async function updateCourse(
  data: updateCourseData
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const response = await fetch(`${BASE_URL}/api/courses`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.error || "Failed to update course",
      };
    }

    return { success: true, message: "Course updated successfully" };
  } catch (error) {
    console.error("Error updating course:", error);
    return {
      success: false,
      error: "Network error occurred while updating course",
    };
  }
}

export async function getCourses() {
  try {
    const response = await fetch(`${BASE_URL}/api/courses`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.error || "Failed to fetch courses",
      };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error("Error fetching courses:", error);
    return {
      success: false,
      error: "Network error occurred while fetching courses",
    };
  }
}

export async function useCourses() {
  return { createCourse, updateCourse };
}
