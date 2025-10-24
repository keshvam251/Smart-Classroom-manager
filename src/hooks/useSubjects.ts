// hooks/useSubjects.ts
import { useState, useEffect } from 'react';
import { 
  Subject, 
  SubjectFormData, 
  getSubjects, 
  addSubject, 
  updateSubject, 
  deleteSubject 
} from '@/lib/firestore/subjects';

export const useSubjects = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    try {
      setLoading(true);
      const subjectsData = await getSubjects();
      setSubjects(subjectsData);
      setError(null);
    } catch (err) {
      setError('Failed to load subjects');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createSubject = async (subjectData: SubjectFormData): Promise<boolean> => {
    try {
      await addSubject(subjectData);
      await loadSubjects(); // Reload the subjects list
      return true;
    } catch (err) {
      setError('Failed to create subject');
      console.error(err);
      return false;
    }
  };

  const editSubject = async (id: string, subjectData: Partial<SubjectFormData>): Promise<boolean> => {
    try {
      await updateSubject(id, subjectData);
      await loadSubjects(); // Reload the subjects list
      return true;
    } catch (err) {
      setError('Failed to update subject');
      console.error(err);
      return false;
    }
  };

  const removeSubject = async (id: string): Promise<boolean> => {
    try {
      await deleteSubject(id);
      await loadSubjects(); // Reload the subjects list
      return true;
    } catch (err) {
      setError('Failed to delete subject');
      console.error(err);
      return false;
    }
  };

  return {
    subjects,
    loading,
    error,
    createSubject,
    editSubject,
    removeSubject,
    refreshSubjects: loadSubjects,
  };
};