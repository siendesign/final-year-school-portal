
"use server"

export interface Department {
  id: number
  name: string
  code: string
  description: string
  head: string
  email: string
  phone: string
  location: string
  established: string
  status: "ACTIVE" | "INACTIVE"
  totalCourses: number
  totalStudents: number
  createdAt?: Date
  updatedAt?: Date
}

export interface CreateDepartmentData {
  name: string
  code: string
  description: string
  head: string
  email: string
  phone: string
  location: string
  established: string
  status: "ACTIVE" | "INACTIVE" 
}

export interface UpdateDepartmentData extends CreateDepartmentData {
  id: number
}

export interface DepartmentResponse {
  success: boolean
  data?: Department | Department[]
  error?: string
  message?: string
  pagination?: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

export async function createDepartment(data: CreateDepartmentData): Promise<DepartmentResponse> {
  try {
    const response = await fetch(`${BASE_URL}/api/departments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...data,
        status: data.status.toUpperCase(), // Convert to enum format
      }),
    })

    const result = await response.json()
    return result
  } catch (error) {
    console.error('Error creating department:', error)
    return {
      success: false,
      error: 'Failed to create department. Please try again.',
    }
  }
}

export async function updateDepartment(data: UpdateDepartmentData): Promise<DepartmentResponse> {
  try {
    const response = await fetch(`${BASE_URL}/api/departments`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...data,
        status: data.status.toUpperCase(), // Convert to enum format
      }),
    })

    const result = await response.json()
    return result
  } catch (error) {
    console.error('Error updating department:', error)
    return {
      success: false,
      error: 'Failed to update department. Please try again.',
    }
  }
}

export async function getDepartments(params?: {
  page?: number
  limit?: number
  search?: string
  status?: string
}): Promise<DepartmentResponse> {
  try {
   

    const response = await fetch(`${BASE_URL}/api/departments`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const result = await response.json()
    return result
  } catch (error) {
    console.error('Error fetching departments:', error)
    return {
      success: false,
      error: 'Failed to fetch departments. Please try again.',
    }
  }
}

export async function deleteDepartment(id: number): Promise<DepartmentResponse> {
  try {
    const response = await fetch(`${BASE_URL}/api/departments?id=${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const result = await response.json()
    return result
  } catch (error) {
    console.error('Error deleting department:', error)
    return {
      success: false,
      error: 'Failed to delete department. Please try again.',
    }
  }
}

// Client-side hooks for React components
export async function useDepartments() {
  return {
    createDepartment,
    updateDepartment,
    getDepartments,
    deleteDepartment,
  }
}