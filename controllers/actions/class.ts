// lib/course-functions.ts
import { toast } from "@/hooks/use-toast";

export interface CourseFormData {
  id?: number;
  code: string;
  name: string;
  departmentId?: number;
  credits: number;
  duration: string;
  level: string;
  description: string;
  prerequisites: string[];
  instructor: string;
  schedule: string;
  room: string;
  capacity: number;
  semester: string;
  status: "ACTIVE" | "SCHEDULED";
}

export interface Course {
  id?: number;
  code: string;
  name: string;
  department: string;
  departmentId?: number;
  credits: number;
  duration: string;
  level: string;
  description: string;
  prerequisites: string[];
  instructor: string;
  schedule: string;
  room: string;
  capacity: number;
  enrolled: number;
  status: "ACTIVE" | "SCHEDULED";
  semester: string;
}

export interface Department {
  id: number;
  name: string;
  code?: string;
}

// Fetch all courses
export async function fetchCourses(): Promise<Course[]> {
  try {
    const response = await fetch("/api/class");
    if (!response.ok) {
      throw new Error("Failed to fetch courses");
    }
    const data = await response.json();
    return data.courses;
  } catch (error) {
    console.error("Error fetching courses:", error);
    toast({
      title: "Error",
      description: "Failed to fetch courses",
      variant: "destructive",
    });
    return [];
  }
}

// Add new course
export async function addCourse(
  courseData: CourseFormData
): Promise<Course | null> {
  try {
    const response = await fetch("/api/class", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(courseData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create course");
    }

    const data = await response.json();
    toast({
      title: "Success",
      description: "Course created successfully",
    });
    return data.course;
  } catch (error) {
    console.error("Error creating course:", error);
    toast({
      title: "Error",
      description:
        error instanceof Error ? error.message : "Failed to create course",
      variant: "destructive",
    });
    return null;
  }
}

// Update course
export async function updateCourse(
  courseId: number,
  courseData: CourseFormData
): Promise<Course | null> {
  try {
    const response = await fetch(`/api/class`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(courseData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to update course");
    }

    const data = await response.json();
    toast({
      title: "Success",
      description: "Course updated successfully",
    });
    return data.course;
  } catch (error) {
    console.error("Error updating course:", error);
    toast({
      title: "Error",
      description:
        error instanceof Error ? error.message : "Failed to update course",
      variant: "destructive",
    });
    return null;
  }
}

// Delete course
export async function deleteCourse(
  courseId: number | undefined
): Promise<boolean> {
  try {
    const response = await fetch(`/api/class`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id: courseId }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to delete course");
    }

    toast({
      title: "Success",
      description: "Course deleted successfully",
    });
    return true;
  } catch (error) {
    console.error("Error deleting course:", error);
    toast({
      title: "Error",
      description:
        error instanceof Error ? error.message : "Failed to delete course",
      variant: "destructive",
    });
    return false;
  }
}

// Fetch departments for dropdown
export async function fetchDepartments(): Promise<Department[]> {
  try {
    const response = await fetch("/api/departments");
    if (!response.ok) {
      throw new Error("Failed to fetch departments");
    }
    const data = await response.json();
    return data.departments;
  } catch (error) {
    console.error("Error fetching departments:", error);
    return [];
  }
}

// Fetch tutors for dropdown
export async function fetchTutors(): Promise<string[]> {
  try {
    const response = await fetch("/api/tutors");
    if (!response.ok) {
      throw new Error("Failed to fetch tutors");
    }
    const data = await response.json();
    return data.tutors;
  } catch (error) {
    console.error("Error fetching tutors:", error);
    return [];
  }
}

// Fetch rooms for dropdown
export async function fetchRooms(): Promise<string[]> {
  try {
    const response = await fetch("/api/rooms");
    if (!response.ok) {
      throw new Error("Failed to fetch rooms");
    }
    const data = await response.json();
    return data.rooms;
  } catch (error) {
    console.error("Error fetching rooms:", error);
    return [];
  }
}

// Fetch available courses for prerequisites
export async function fetchAvailableCourses(): Promise<
  { code: string; name: string }[]
> {
  try {
    const response = await fetch("/api/courses/available");
    if (!response.ok) {
      throw new Error("Failed to fetch available courses");
    }
    const data = await response.json();
    return data.courses;
  } catch (error) {
    console.error("Error fetching available courses:", error);
    return [];
  }
}
