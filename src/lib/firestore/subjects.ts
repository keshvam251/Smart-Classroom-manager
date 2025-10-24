// lib/firestore/subjects.ts
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  orderBy,
  DocumentData, 
  getDoc,
  where
} from 'firebase/firestore';
import { db } from '../firebase/firebasemain';

export interface Subject {
  id?: string; // Document ID from Firestore
  subject_id: number;          
  subject_name: string;      
  subject_code: string;       
  course_level: "UG" | "PG";  
  year: number;                
  semester: number;            
  department_ids: number[];    
  credits: number;             
   syllabus_link: string | undefined;     // New optional field
  created_at: Date;           
  updated_at: Date;            
}

export interface SubjectFormData extends Omit<Subject, 'id' | 'created_at' | 'updated_at'> {}

// Get all subjects
export const getSubjects = async (): Promise<Subject[]> => {
  try {
    const q = query(collection(db, 'subjects'), orderBy('subject_name'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Subject));
  } catch (error) {
    console.error('Error getting subjects:', error);
    throw error;
  }
};

// Get subject by ID
export const getSubject = async (id: string): Promise<Subject | null> => {
  try {
    const docRef = doc(db, 'subjects', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      } as Subject;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting subject:', error);
    throw error;
  }
};

// Add a new subject
export const addSubject = async (subjectData: SubjectFormData) => {
  const docRef = await addDoc(collection(db, 'subjects'), {
    ...subjectData,
    created_at: new Date(),
    updated_at: new Date(),
  });
  return docRef.id;
};

export const updateSubject = async (id: string, subjectData: Partial<SubjectFormData>) => {
  await updateDoc(doc(db, 'subjects', id), {
    ...subjectData,
    updated_at: new Date(),
  });
};

// Delete a subject
export const deleteSubject = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'subjects', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting subject:', error);
    throw error;
  }
};

// Get subjects by department ID
export const getSubjectsByDepartment = async (departmentId: number): Promise<Subject[]> => {
  try {
    const q = query(
      collection(db, 'subjects'), 
      where('department_ids', 'array-contains', departmentId),
      orderBy('subject_name')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Subject));
  } catch (error) {
    console.error('Error getting subjects by department:', error);
    throw error;
  }
};