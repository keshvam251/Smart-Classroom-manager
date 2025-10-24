// lib/firestore/department.ts
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  DocumentData, 
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase/firebasemain';

export interface Department {
  id?: string; // Document ID from Firestore
  department_id: number;        
  course_id: number;            
  dept_name: string;            
  faculty_count: number;        
  hod_id: string; // Changed to string to match User.uid              
  established_year: number;    
  building_location: string;    
  contact_email: string;        
  contact_phone: string;        
  about: string;               
  created_at: Date;             
  updated_at: Date;             
}

export interface DepartmentFormData extends Omit<Department, 'id' | 'created_at' | 'updated_at'> {}

// Get all departments
export const getDepartments = async (): Promise<Department[]> => {
  try {
    const q = query(collection(db, 'departments'), orderBy('dept_name'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Department));
  } catch (error) {
    console.error('Error getting departments:', error);
    throw error;
  }
};

// Get department by ID
export const getDepartment = async (id: string): Promise<Department | null> => {
  try {
    const docRef = doc(db, 'departments', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      } as Department;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting department:', error);
    throw error;
  }
};

// Add a new department
export const addDepartment = async (departmentData: DepartmentFormData): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'departments'), {
      ...departmentData,
      created_at: new Date(),
      updated_at: new Date()
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error adding department:', error);
    throw error;
  }
};

// Update a department
export const updateDepartment = async (id: string, departmentData: Partial<DepartmentFormData>): Promise<void> => {
  try {
    const docRef = doc(db, 'departments', id);
    await updateDoc(docRef, {
      ...departmentData,
      updated_at: new Date()
    });
  } catch (error) {
    console.error('Error updating department:', error);
    throw error;
  }
};

// Delete a department
export const deleteDepartment = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'departments', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting department:', error);
    throw error;
  }
};

// Get departments by course ID
export const getDepartmentsByCourse = async (courseId: number): Promise<Department[]> => {
  try {
    const q = query(
      collection(db, 'departments'), 
      where('course_id', '==', courseId),
      orderBy('dept_name')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Department));
  } catch (error) {
    console.error('Error getting departments by course:', error);
    throw error;
  }
};