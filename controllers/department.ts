interface DepartmentOption {
  id: number;
  name: string;
  code: string;
}

interface ApiResponse {
  success: boolean;
  data: DepartmentOption[];
  error?: string;
}

export const fetchDepartmentsForSelect = async (): Promise<
  DepartmentOption[]
> => {
  try {
    const response = await fetch("/api/departments", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: ApiResponse = await response.json();

    if (!result.success) {
      throw new Error(result.error || "Failed to fetch departments");
    }

    // Transform the data to only include what's needed for select options
    return result.data.map((dept) => ({
      id: dept.id,
      name: dept.name,
      code: dept.code,
    }));
  } catch (error) {
    console.error("Error fetching departments for select:", error);
    throw new Error("Failed to load departments");
  }
};
