// hooks/useCourses.ts
import { useState, useEffect } from 'react';
import { Course, CourseFormData, getCourses, addCourse, updateCourse, deleteCourse } from '@/lib/firestore/courses';

export const useCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const coursesData = await getCourses();
      setCourses(coursesData);
      setError(null);
    } catch (err) {
      setError('Failed to load courses');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createCourse = async (courseData: CourseFormData): Promise<boolean> => {
    try {
      await addCourse(courseData);
      await loadCourses(); // Reload the courses list
      return true;
    } catch (err) {
      setError('Failed to create course');
      console.error(err);
      return false;
    }
  };

  const editCourse = async (id: string, courseData: CourseFormData): Promise<boolean> => {
    try {
      await updateCourse(id, courseData);
      await loadCourses(); // Reload the courses list
      return true;
    } catch (err) {
      setError('Failed to update course');
      console.error(err);
      return false;
    }
  };

  const removeCourse = async (id: string): Promise<boolean> => {
    try {
      await deleteCourse(id);
      await loadCourses(); // Reload the courses list
      return true;
    } catch (err) {
      setError('Failed to delete course');
      console.error(err);
      return false;
    }
  };

  return {
    courses,
    loading,
    error,
    createCourse,
    editCourse,
    removeCourse,
    refreshCourses: loadCourses,
  };
};