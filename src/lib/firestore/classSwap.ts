// lib/firestore/classSwap.ts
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
  getDoc,
  DocumentData
} from 'firebase/firestore';
import { db } from '../firebase/firebasemain';

export interface ClassSwapRequest {
  id?: string;
  facultyId: string;
  facultyName: string;
  department: string;
  originalClass: {
    day: number;
    timeSlot: string;
    subject: string;
    subjectCode: string;
    classroom: string;
    semester: number;
    course: string;
  };
  requestedSwap: {
    day: number;
    timeSlot: string;
    reason: string;
    preferredFaculty?: string;
  };
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface ClassSwapRequestFormData extends Omit<ClassSwapRequest, 'id' | 'createdAt' | 'updatedAt'> {}

const classSwapCollection = 'class_swap_requests';

export const createClassSwapRequest = async (requestData: ClassSwapRequestFormData): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, classSwapCollection), {
      ...requestData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating class swap request:', error);
    throw error;
  }
};

export const getClassSwapRequestsByDepartment = async (department: string): Promise<ClassSwapRequest[]> => {
  try {
    const q = query(
      collection(db, classSwapCollection),
      where('department', '==', department),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as ClassSwapRequest));
  } catch (error) {
    console.error('Error getting class swap requests:', error);
    throw error;
  }
};

export const getClassSwapRequestsByFaculty = async (facultyId: string): Promise<ClassSwapRequest[]> => {
  try {
    const q = query(
      collection(db, classSwapCollection),
      where('facultyId', '==', facultyId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as ClassSwapRequest));
  } catch (error) {
    console.error('Error getting faculty class swap requests:', error);
    throw error;
  }
};

export const updateClassSwapRequest = async (id: string, updates: Partial<ClassSwapRequest>): Promise<void> => {
  try {
    const docRef = doc(db, classSwapCollection, id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error updating class swap request:', error);
    throw error;
  }
};

export const approveClassSwap = async (requestId: string, reviewedBy: string, notes?: string): Promise<void> => {
  try {
    await updateClassSwapRequest(requestId, {
      status: 'approved',
      reviewedBy,
      reviewNotes: notes,
    });
  } catch (error) {
    console.error('Error approving class swap:', error);
    throw error;
  }
};

export const rejectClassSwap = async (requestId: string, reviewedBy: string, notes?: string): Promise<void> => {
  try {
    await updateClassSwapRequest(requestId, {
      status: 'rejected',
      reviewedBy,
      reviewNotes: notes,
    });
  } catch (error) {
    console.error('Error rejecting class swap:', error);
    throw error;
  }
};