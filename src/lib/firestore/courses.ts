// lib/firestore/courses.ts
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc,
  query,
  orderBy,
  Timestamp,
  DocumentData
} from 'firebase/firestore';
import { db } from '../firebase/firebasemain';

export interface Course {
  course_id: number; 
  course_name: string; 
  course_level: "UG" | "PG" | "PhD"; 
  duration_years: number;
  total_semesters: number; 
  affiliated_university: string; 
  no_of_seats_available: number; 
  eligibility: string; 
  description?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CourseFormData extends Omit<Course, 'course_id' | 'created_at' | 'updated_at'> {
  course_id?: number;
}

// Convert Firestore data to Course object
const courseFromFirestore = (data: DocumentData, id: string): Course => {
  return {
    course_id: data.course_id,
    course_name: data.course_name,
    course_level: data.course_level,
    duration_years: data.duration_years,
    total_semesters: data.total_semesters,
    affiliated_university: data.affiliated_university,
    no_of_seats_available: data.no_of_seats_available,
    eligibility: data.eligibility,
    description: data.description,
    created_at: data.created_at?.toDate() || new Date(),
    updated_at: data.updated_at?.toDate() || new Date(),
  };
};

// Convert Course object to Firestore data
const courseToFirestore = (course: CourseFormData): DocumentData => {
  return {
    course_id: course.course_id,
    course_name: course.course_name,
    course_level: course.course_level,
    duration_years: course.duration_years,
    total_semesters: course.total_semesters,
    affiliated_university: course.affiliated_university,
    no_of_seats_available: course.no_of_seats_available,
    eligibility: course.eligibility,
    description: course.description || '',
    updated_at: Timestamp.now(),
  };
};

// Get all courses
export const getCourses = async (): Promise<Course[]> => {
  const q = query(collection(db, 'courses'), orderBy('course_name'));
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => 
    courseFromFirestore(doc.data(), doc.id)
  );
};

// Get a single course by ID
export const getCourse = async (id: string): Promise<Course | null> => {
  const docRef = doc(db, 'courses', id);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return courseFromFirestore(docSnap.data(), docSnap.id);
  }
  
  return null;
};

// Add a new course
export const addCourse = async (course: CourseFormData): Promise<string> => {
  // Get the next course_id
  const courses = await getCourses();
  const nextCourseId = courses.length > 0 
    ? Math.max(...courses.map(c => c.course_id)) + 1 
    : 1;
  
  const courseData = {
    ...courseToFirestore(course),
    course_id: nextCourseId,
    created_at: Timestamp.now(),
  };
  
  const docRef = await addDoc(collection(db, 'courses'), courseData);
  return docRef.id;
};

// Update a course
export const updateCourse = async (id: string, course: CourseFormData): Promise<void> => {
  const docRef = doc(db, 'courses', id);
  await updateDoc(docRef, courseToFirestore(course));
};

// Delete a course
export const deleteCourse = async (id: string): Promise<void> => {
  const docRef = doc(db, 'courses', id);
  await deleteDoc(docRef);
};