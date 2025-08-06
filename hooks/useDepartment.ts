// hooks/useDepartments.ts
import { useState, useEffect } from "react";

interface DepartmentOption {
  value: number;
  label: string;
  code: string;
  name: string;
  description: string;
  head: string;
  email: string;
  phone: string;
  location: string;
  established: string;
  status: string;
  classes?: ClassOption[];
  subjects?: SubjectOption[];
}

interface ClassOption {
  value: number;
  label: string;
  classCode: string;
  className: string;
  description: string;
  credits: number;
  capacity: number;
  enrolled: number;
  semester: string;
  year: number;
  status: string;
  subject: {
    id: number;
    name: string;
  };
  departmentId?: number;
  departmentName?: string;
  departmentCode?: string;
}

interface SubjectOption {
  value: number;
  label: string;
  name: string;
  description: string;
  department: string;
  departmentId?: number;
  departmentName?: string;
  departmentCode?: string;
}

interface DepartmentsResponse {
  departments: DepartmentOption[];
  allClasses?: ClassOption[];
  allSubjects?: SubjectOption[];
  meta: {
    total: number;
    timestamp: string;
  };
}

interface UseDepartmentsOptions {
  includeClasses?: boolean;
  includeSubjects?: boolean;
  status?: "ACTIVE" | "INACTIVE";
}

interface UseDepartmentsReturn {
  departments: DepartmentOption[];
  allClasses: ClassOption[];
  allSubjects: SubjectOption[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useDepartments = (
  options: UseDepartmentsOptions = {}
): UseDepartmentsReturn => {
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [allClasses, setAllClasses] = useState<ClassOption[]>([]);
  const [allSubjects, setAllSubjects] = useState<SubjectOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (options.includeClasses) params.append("includeClasses", "true");
      if (options.includeSubjects) params.append("includeSubjects", "true");
      if (options.status) params.append("status", options.status);

      console.log(params.toString());

      const response = await fetch(
        `/api/departments/with-class?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: DepartmentsResponse = await response.json();

      setDepartments(data.departments);
      setAllClasses(data.allClasses || []);
      setAllSubjects(data.allSubjects || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch departments"
      );
      console.error("Error fetching departments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, [options.includeClasses, options.includeSubjects, options.status]);

  return {
    departments,
    allClasses,
    allSubjects,
    loading,
    error,
    refetch: fetchDepartments,
  };
};

// Simplified hook for just department options (lighter weight)
export const useDepartmentOptions = () => {
  const [options, setOptions] = useState<
    { value: number; label: string; code: string; name: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOptions = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/departments");

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setOptions(
        data.departments.map((dept: DepartmentOption) => ({
          value: dept.value,
          label: dept.label,
          code: dept.code,
          name: dept.name,
        }))
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch department options"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOptions();
  }, []);

  return { options, loading, error, refetch: fetchOptions };
};
