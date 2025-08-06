// React Hook version (if using React)
import { fetchDepartmentsForSelect } from "@/controllers/department";
import { useState, useEffect } from "react";

interface DepartmentOption {
  id: number;
  name: string;
  code: string;
}

export const useDepartmentsForSelect = () => {
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchDepartmentsForSelect();
      setDepartments(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load departments"
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadDepartments();
  }, []);

  return { departments, loading, error, refetch: () => loadDepartments() };
};
