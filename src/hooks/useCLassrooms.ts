// hooks/useClassrooms.ts
import { useState, useEffect } from 'react';
import { 
  Classroom, 
  getClassroomsByLevel, 
  getClassroomById,
  subscribeToClassrooms
} from '@/lib/firestore/infrastructure';

export const useClassrooms = (levelId?: string) => {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (levelId) {
      loadClassrooms(levelId);
    } else {
      setClassrooms([]);
      setLoading(false);
    }
  }, [levelId]);

  const loadClassrooms = async (levelId: string) => {
    try {
      setLoading(true);
      const classroomsData = await getClassroomsByLevel(levelId);
      setClassrooms(classroomsData);
      setError(null);
    } catch (err) {
      setError('Failed to load classrooms');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getClassroom = async (classroomId: string): Promise<Classroom | null> => {
    try {
      return await getClassroomById(classroomId);
    } catch (err) {
      setError('Failed to load classroom');
      console.error(err);
      return null;
    }
  };

  return {
    classrooms,
    loading,
    error,
    getClassroom,
  };
};