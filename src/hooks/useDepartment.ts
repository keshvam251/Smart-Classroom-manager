// hooks/useDepartments.ts
import { useState, useEffect } from 'react';
import { 
  Department, 
  DepartmentFormData, 
  getDepartments, 
  addDepartment, 
  updateDepartment, 
  deleteDepartment 
} from '@/lib/firestore/department';

export const useDepartments = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      const departmentsData = await getDepartments();
      setDepartments(departmentsData);
      setError(null);
    } catch (err) {
      setError('Failed to load departments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createDepartment = async (departmentData: DepartmentFormData): Promise<boolean> => {
    try {
      await addDepartment(departmentData);
      await loadDepartments(); // Reload the departments list
      return true;
    } catch (err) {
      setError('Failed to create department');
      console.error(err);
      return false;
    }
  };

  const editDepartment = async (id: string, departmentData: Partial<DepartmentFormData>): Promise<boolean> => {
    try {
      await updateDepartment(id, departmentData);
      await loadDepartments(); // Reload the departments list
      return true;
    } catch (err) {
      setError('Failed to update department');
      console.error(err);
      return false;
    }
  };

  const removeDepartment = async (id: string): Promise<boolean> => {
    try {
      await deleteDepartment(id);
      await loadDepartments(); // Reload the departments list
      return true;
    } catch (err) {
      setError('Failed to delete department');
      console.error(err);
      return false;
    }
  };

  return {
    departments,
    loading,
    error,
    createDepartment,
    editDepartment,
    removeDepartment,
    refreshDepartments: loadDepartments,
  };
};