import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  getDocs,
  DocumentData
} from 'firebase/firestore';
import { db } from '../firebase/firebasemain';

export interface FacultyAvailability {
  id?: string;
  facultyId: string;
  availability: {
    [day: string]: {
      [timeSlot: string]: {
        available: boolean;
        scheduled: boolean;
      }
    }
  };
  lastUpdated: Date;
  teachingLoad?: {
    maxHoursPerWeek: number;
    currentHours: number;
  };
}


const availabilityCollection = 'faculty_availability';
// Helper function to safely convert Firestore data to FacultyAvailability
const convertToFacultyAvailability = (id: string, data: DocumentData): FacultyAvailability => {
  // Ensure all fields are properly defined
  const availabilityData: FacultyAvailability = {
    id,
    facultyId: data.facultyId || '',
    availability: data.availability || {},
    lastUpdated: data.lastUpdated?.toDate() || new Date(),
  };

  // Only add teachingLoad if it exists and has valid values
  if (data.teachingLoad && typeof data.teachingLoad === 'object') {
    availabilityData.teachingLoad = {
      maxHoursPerWeek: data.teachingLoad.maxHoursPerWeek || 20,
      currentHours: data.teachingLoad.currentHours || 0
    };
  }

  return availabilityData;
};

export const getFacultyAvailability = async (facultyId: string): Promise<FacultyAvailability | null> => {
  try {
    const docRef = doc(db, availabilityCollection, facultyId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return convertToFacultyAvailability(docSnap.id, docSnap.data());
    }
    return null;
  } catch (error) {
    console.error('Error getting faculty availability:', error);
    throw error;
  }
};

export const updateFacultyAvailability = async (facultyId: string, availability: FacultyAvailability): Promise<void> => {
  try {
    const docRef = doc(db, availabilityCollection, facultyId);
    
    // Prepare data for Firestore, ensuring no undefined values
    const firestoreData: any = {
      facultyId: availability.facultyId,
      availability: availability.availability,
      lastUpdated: new Date(),
    };

    // Only include teachingLoad if it exists and has valid values
    if (availability.teachingLoad) {
      firestoreData.teachingLoad = {
        maxHoursPerWeek: availability.teachingLoad.maxHoursPerWeek || 20,
        currentHours: availability.teachingLoad.currentHours || 0
      };
    }

    await setDoc(docRef, firestoreData, { merge: true });
  } catch (error) {
    console.error('Error updating faculty availability:', error);
    throw error;
  }
};

export const getMultipleFacultyAvailability = async (facultyIds: string[]): Promise<FacultyAvailability[]> => {
  try {
    // Firestore 'in' queries are limited to 10 items
    if (facultyIds.length > 10) {
      throw new Error('Cannot query more than 10 faculty IDs at once');
    }
    
    const q = query(
      collection(db, availabilityCollection),
      where('facultyId', 'in', facultyIds)
    );
    
    const querySnapshot = await getDocs(q);
    const availability: FacultyAvailability[] = [];
    
    querySnapshot.forEach((doc) => {
      availability.push(convertToFacultyAvailability(doc.id, doc.data()));
    });
    
    return availability;
  } catch (error) {
    console.error('Error getting multiple faculty availability:', error);
    throw error;
  }
};

export const checkFacultyAvailability = async (
  facultyId: string, 
  day: number, 
  timeSlot: string
): Promise<boolean> => {
  try {
    const availability = await getFacultyAvailability(facultyId);
    if (!availability) return true; // Default to available if no preference set
    
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayKey = days[day];
    
    const slotAvailability = availability.availability[dayKey]?.[timeSlot];
    return slotAvailability ? slotAvailability.available : true;
  } catch (error) {
    console.error('Error checking faculty availability:', error);
    return false;
  }
};

export const updateFacultyScheduledSlots = async (
  facultyId: string,
  timetableEntries: any[]
): Promise<void> => {
  try {
    const availability = await getFacultyAvailability(facultyId) || {
      facultyId,
      availability: {},
      lastUpdated: new Date()
    };

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    
    // Reset all scheduled flags
    Object.keys(availability.availability).forEach(day => {
      Object.keys(availability.availability[day]).forEach(timeSlot => {
        if (availability.availability[day][timeSlot]) {
          availability.availability[day][timeSlot].scheduled = false;
        }
      });
    });

    // Mark scheduled slots
    timetableEntries.forEach(entry => {
      if (!entry.isBreak && entry.teacherId === facultyId) {
        const dayKey = days[entry.day];
        const timeSlot = `${entry.startTime}-${entry.endTime}`;
        
        if (!availability.availability[dayKey]) {
          availability.availability[dayKey] = {};
        }
        
        if (!availability.availability[dayKey][timeSlot]) {
          availability.availability[dayKey][timeSlot] = {
            available: true,
            scheduled: true
          };
        } else {
          availability.availability[dayKey][timeSlot].scheduled = true;
        }
      }
    });

    await updateFacultyAvailability(facultyId, availability);
  } catch (error) {
    console.error('Error updating faculty scheduled slots:', error);
    throw error;
  }
};

// Additional utility functions
export const getAllFacultyAvailability = async (): Promise<FacultyAvailability[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, availabilityCollection));
    const availability: FacultyAvailability[] = [];
    
    querySnapshot.forEach((doc) => {
      availability.push(convertToFacultyAvailability(doc.id, doc.data()));
    });
    
    return availability;
  } catch (error) {
    console.error('Error getting all faculty availability:', error);
    throw error;
  }
};

export const initializeFacultyAvailability = async (facultyId: string): Promise<void> => {
  try {
    const existing = await getFacultyAvailability(facultyId);
    if (!existing) {
      const defaultAvailability: FacultyAvailability = {
        facultyId,
        availability: {},
        lastUpdated: new Date(),
        teachingLoad: {
          maxHoursPerWeek: 20,
          currentHours: 0
        }
      };
      await updateFacultyAvailability(facultyId, defaultAvailability);
    }
  } catch (error) {
    console.error('Error initializing faculty availability:', error);
    throw error;
  }
};