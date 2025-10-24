import { db } from "../firebase/firebasemain";
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  onSnapshot,
  getDoc,
  increment,
  runTransaction
} from 'firebase/firestore';

// Types
export type ClassroomStatus = 'available' | 'maintenance' | 'reserved';

export type ClassroomType = 'lecture' | 'lab' | 'seminar' | 'computer' | 'special';

export interface Building {
  id: string;
  name: string;
  address: string;
  city: string;
  contactNumber: string;
  totalLevels: number;
  totalClassrooms: number;
  totalCapacity: number;
  lastUpdated: string;
  hasBasement: boolean;
}

export interface Level {
  id: string;
  buildingId: string;
  levelNumber: number;
  levelName: string;
  totalClassrooms: number;
  totalCapacity: number;
  lastUpdated: string;
  isGroundFloor: boolean;
}

export interface Classroom {
  id: string;
  buildingId: string;
  levelId: string;
  classroomNumber: string;
  displayName: string;
  capacity: number;
  status: ClassroomStatus;
  type: ClassroomType;
  equipment?: string[];
  features?: string[];
  lastUpdated: string;
  isWheelchairAccessible: boolean;
  hasProjector: boolean;
  hasWhiteboard: boolean;
  hasAirConditioning: boolean;
}

// Collections
const buildingsCollection = 'buildings';
const levelsCollection = 'levels';
const classroomsCollection = 'classrooms';

// Utility function for error handling
const handleFirestoreError = (error: unknown, context: string): never => {
  console.error(`Error in ${context}:`, error);
  throw new Error(`Failed to ${context}. Please try again.`);
};

// Building CRUD Operations
export const addBuilding = async (building: Omit<Building, 'id' | 'lastUpdated' | 'totalLevels' | 'totalClassrooms' | 'totalCapacity'>): Promise<string> => {
  try {
    const newBuildingRef = doc(collection(db, buildingsCollection));
    const newBuilding: Building = {
      ...building,
      id: newBuildingRef.id,
      totalLevels: 0,
      totalClassrooms: 0,
      totalCapacity: 0,
      hasBasement: false,
      lastUpdated: new Date().toISOString()
    };
    await setDoc(newBuildingRef, newBuilding);
    return newBuildingRef.id;
  } catch (error) {
    return handleFirestoreError(error, 'add building');
  }
};

export const updateBuilding = async (buildingId: string, buildingData: Partial<Omit<Building, 'id' | 'totalLevels' | 'totalClassrooms' | 'totalCapacity'>>): Promise<void> => {
  try {
    const buildingRef = doc(db, buildingsCollection, buildingId);
    await updateDoc(buildingRef, {
      ...buildingData,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, 'update building');
  }
};

export const deleteBuilding = async (buildingId: string): Promise<void> => {
  try {
    await runTransaction(db, async (transaction) => {
      // Get all levels in the building
      const levelsQuery = query(collection(db, levelsCollection), where('buildingId', '==', buildingId));
      const levelsSnapshot = await getDocs(levelsQuery);
      
      // Delete all classrooms in each level
      for (const levelDoc of levelsSnapshot.docs) {
        const levelId = levelDoc.id;
        const classroomsQuery = query(collection(db, classroomsCollection), where('levelId', '==', levelId));
        const classroomsSnapshot = await getDocs(classroomsQuery);
        
        for (const classroomDoc of classroomsSnapshot.docs) {
          transaction.delete(classroomDoc.ref);
        }
        
        // Delete the level
        transaction.delete(levelDoc.ref);
      }
      
      // Finally delete the building
      const buildingRef = doc(db, buildingsCollection, buildingId);
      transaction.delete(buildingRef);
    });
  } catch (error) {
    handleFirestoreError(error, 'delete building');
  }
};

export const getBuildings = async (): Promise<Building[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, buildingsCollection));
    return querySnapshot.docs.map(doc => doc.data() as Building);
  } catch (error) {
    return handleFirestoreError(error, 'fetch buildings');
  }
};

export const getBuildingById = async (buildingId: string): Promise<Building | null> => {
  try {
    const docRef = doc(db, buildingsCollection, buildingId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() as Building : null;
  } catch (error) {
    return handleFirestoreError(error, 'fetch building by ID');
  }
};

export const subscribeToBuildings = (callback: (buildings: Building[]) => void, errorCallback?: (error: Error) => void): () => void => {
  return onSnapshot(
    collection(db, buildingsCollection), 
    (snapshot) => {
      const buildings = snapshot.docs.map(doc => doc.data() as Building);
      callback(buildings);
    },
    (error) => {
      console.error('Error in buildings subscription:', error);
      errorCallback?.(new Error('Failed to subscribe to buildings updates'));
    }
  );
};

// Level CRUD Operations
export const addLevel = async (
  level: Omit<Level, 'id' | 'lastUpdated' | 'totalClassrooms' | 'totalCapacity'> & { levelNumber: number }
): Promise<string> => {
  try {
    // Validate building exists
    const buildingRef = doc(db, buildingsCollection, level.buildingId);
    const buildingSnap = await getDoc(buildingRef);
    if (!buildingSnap.exists()) {
      throw new Error('Building does not exist');
    }

    const newLevelRef = doc(collection(db, levelsCollection));
    const newLevel: Level = {
      ...level,
      id: newLevelRef.id,
      levelName: level.levelNumber === 0 ? 'Ground Floor' : 
                level.levelNumber < 0 ? `Basement ${Math.abs(level.levelNumber)}` : 
                `Level ${level.levelNumber}`,
      totalClassrooms: 0,
      totalCapacity: 0,
      isGroundFloor: level.levelNumber === 0,
      lastUpdated: new Date().toISOString()
    };

    await runTransaction(db, async (transaction) => {
      transaction.set(newLevelRef, newLevel);
      
      // Update building's level count
      transaction.update(buildingRef, {
        totalLevels: increment(1),
        lastUpdated: new Date().toISOString(),
        hasBasement: level.levelNumber < 0 ? true : buildingSnap.data()?.hasBasement
      });
    });

    return newLevelRef.id;
  } catch (error) {
    return handleFirestoreError(error, 'add level');
  }
};

export const updateLevel = async (levelId: string, levelData: Partial<Omit<Level, 'id' | 'buildingId' | 'totalClassrooms' | 'totalCapacity'>>): Promise<void> => {
  try {
    const levelRef = doc(db, levelsCollection, levelId);
    await updateDoc(levelRef, {
      ...levelData,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, 'update level');
  }
};

export const deleteLevel = async (levelId: string): Promise<void> => {
  try {
    await runTransaction(db, async (transaction) => {
      const levelRef = doc(db, levelsCollection, levelId);
      const levelSnap = await transaction.get(levelRef);
      
      if (!levelSnap.exists()) {
        throw new Error('Level does not exist');
      }

      const level = levelSnap.data() as Level;
      const buildingRef = doc(db, buildingsCollection, level.buildingId);
      
      // Get all classrooms in this level
      const classroomsQuery = query(collection(db, classroomsCollection), where('levelId', '==', levelId));
      const classroomsSnapshot = await getDocs(classroomsQuery);
      
      // Delete all classrooms
      for (const classroomDoc of classroomsSnapshot.docs) {
        transaction.delete(classroomDoc.ref);
      }
      
      // Delete the level
      transaction.delete(levelRef);
      
      // Update building counts
      transaction.update(buildingRef, {
        totalLevels: increment(-1),
        totalClassrooms: increment(-level.totalClassrooms),
        totalCapacity: increment(-level.totalCapacity),
        lastUpdated: new Date().toISOString()
      });
    });
  } catch (error) {
    handleFirestoreError(error, 'delete level');
  }
};

export const getLevelsByBuilding = async (buildingId: string): Promise<Level[]> => {
  try {
    const q = query(collection(db, levelsCollection), where('buildingId', '==', buildingId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as Level);
  } catch (error) {
    return handleFirestoreError(error, 'fetch levels by building');
  }
};

export const subscribeToLevels = (buildingId: string, callback: (levels: Level[]) => void, errorCallback?: (error: Error) => void): () => void => {
  const q = query(collection(db, levelsCollection), where('buildingId', '==', buildingId));
  return onSnapshot(
    q, 
    (snapshot) => {
      const levels = snapshot.docs.map(doc => doc.data() as Level);
      callback(levels);
    },
    (error) => {
      console.error('Error in levels subscription:', error);
      errorCallback?.(new Error('Failed to subscribe to levels updates'));
    }
  );
};

// Classroom CRUD Operations
export const addClassroom = async (
  classroom: Omit<Classroom, 'id' | 'lastUpdated' | 'status' | 'displayName'> & { status?: ClassroomStatus }
): Promise<string> => {
  try {
    // Validate level exists
    const levelRef = doc(db, levelsCollection, classroom.levelId);
    const levelSnap = await getDoc(levelRef);
    if (!levelSnap.exists()) {
      throw new Error('Level does not exist');
    }

    const level = levelSnap.data() as Level;
    const buildingRef = doc(db, buildingsCollection, level.buildingId);

    const newClassroomRef = doc(collection(db, classroomsCollection));
    const displayName = `${level.levelName} - ${classroom.classroomNumber}`;
    
    const newClassroom: Classroom = {
      ...classroom,
      id: newClassroomRef.id,
      displayName,
      status: classroom.status || 'available',
      lastUpdated: new Date().toISOString(),
      equipment: classroom.equipment || [],
      features: classroom.features || [],
      isWheelchairAccessible: classroom.isWheelchairAccessible || false,
      hasProjector: classroom.hasProjector || false,
      hasWhiteboard: classroom.hasWhiteboard || false,
      hasAirConditioning: classroom.hasAirConditioning || false
    };

    await runTransaction(db, async (transaction) => {
      transaction.set(newClassroomRef, newClassroom);
      
      // Update level counts
      transaction.update(levelRef, {
        totalClassrooms: increment(1),
        totalCapacity: increment(classroom.capacity),
        lastUpdated: new Date().toISOString()
      });
      
      // Update building counts
      transaction.update(buildingRef, {
        totalClassrooms: increment(1),
        totalCapacity: increment(classroom.capacity),
        lastUpdated: new Date().toISOString()
      });
    });

    return newClassroomRef.id;
  } catch (error) {
    return handleFirestoreError(error, 'add classroom');
  }
};

export const updateClassroom = async (
  classroomId: string, 
  classroomData: Partial<Omit<Classroom, 'id' | 'buildingId' | 'levelId' | 'lastUpdated'>>
): Promise<void> => {
  try {
    const classroomRef = doc(db, classroomsCollection, classroomId);
    await updateDoc(classroomRef, {
      ...classroomData,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, 'update classroom');
  }
};

export const deleteClassroom = async (classroomId: string): Promise<void> => {
  try {
    await runTransaction(db, async (transaction) => {
      const classroomRef = doc(db, classroomsCollection, classroomId);
      const classroomSnap = await transaction.get(classroomRef);
      
      if (!classroomSnap.exists()) {
        throw new Error('Classroom does not exist');
      }

      const classroom = classroomSnap.data() as Classroom;
      const levelRef = doc(db, levelsCollection, classroom.levelId);
      const buildingRef = doc(db, buildingsCollection, classroom.buildingId);
      
      // Delete the classroom
      transaction.delete(classroomRef);
      
      // Update level counts
      transaction.update(levelRef, {
        totalClassrooms: increment(-1),
        totalCapacity: increment(-classroom.capacity),
        lastUpdated: new Date().toISOString()
      });
      
      // Update building counts
      transaction.update(buildingRef, {
        totalClassrooms: increment(-1),
        totalCapacity: increment(-classroom.capacity),
        lastUpdated: new Date().toISOString()
      });
    });
  } catch (error) {
    handleFirestoreError(error, 'delete classroom');
  }
};

export const getClassroomsByLevel = async (levelId: string): Promise<Classroom[]> => {
  try {
    const q = query(collection(db, classroomsCollection), where('levelId', '==', levelId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as Classroom);
  } catch (error) {
    return handleFirestoreError(error, 'fetch classrooms by level');
  }
};

export const getClassroomById = async (classroomId: string): Promise<Classroom | null> => {
  try {
    const docRef = doc(db, classroomsCollection, classroomId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() as Classroom : null;
  } catch (error) {
    return handleFirestoreError(error, 'fetch classroom by ID');
  }
};

export const setClassroomStatus = async (classroomId: string, status: ClassroomStatus): Promise<void> => {
  try {
    const classroomRef = doc(db, classroomsCollection, classroomId);
    await updateDoc(classroomRef, {
      status,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, 'set classroom status');
  }
};

export const subscribeToClassrooms = (
  buildingId: string, 
  callback: (classrooms: Classroom[]) => void, 
  errorCallback?: (error: Error) => void
): () => void => {
  const q = query(collection(db, classroomsCollection), where('buildingId', '==', buildingId));
  return onSnapshot(
    q, 
    (snapshot) => {
      const classrooms = snapshot.docs.map(doc => doc.data() as Classroom);
      callback(classrooms);
    },
    (error) => {
      console.error('Error in classrooms subscription:', error);
      errorCallback?.(new Error('Failed to subscribe to classrooms updates'));
    }
  );
};

export const subscribeToLevelClassrooms = (
  levelId: string, 
  callback: (classrooms: Classroom[]) => void, 
  errorCallback?: (error: Error) => void
): () => void => {
  const q = query(collection(db, classroomsCollection), where('levelId', '==', levelId));
  return onSnapshot(
    q, 
    (snapshot) => {
      const classrooms = snapshot.docs.map(doc => doc.data() as Classroom);
      callback(classrooms);
    },
    (error) => {
      console.error('Error in level classrooms subscription:', error);
      errorCallback?.(new Error('Failed to subscribe to level classrooms updates'));
    }
  );
};


// Additional types for bookings
export type BookingStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type RecurrencePattern = 'none' | 'daily' | 'weekly' | 'monthly';
export type Property = 'teacher' | 'admin' | 'student' | 'staff';

export interface Booking {
  id: string;
  userId: string; // ID of the user who made the booking
  classroomId: string;
  buildingId: string;
  title: string;
  description: string;
  date: string; // ISO date string (YYYY-MM-DD)
  startTime: string; // HH:MM in 24-hour format
  endTime: string; // HH:MM in 24-hour format
  status: BookingStatus;
  recurrence: RecurrencePattern;
  recurrenceEndDate?: string; // ISO date string for recurring events
  createdAt: string;
  updatedAt: string;
  attendees?: string[]; // Array of user IDs
  equipmentRequests?: string[];
  specialRequirements?: string;
}

export interface Timetable {
  id: string;
  classroomId: string;
  dayOfWeek: number; // 0 (Sunday) to 6 (Saturday)
  period: number; // 1-5 (or however many periods you have)
  subject: string;
  teacherId: string;
  groupId: string;
  startTime: string;
  endTime: string;
  term: string; // e.g., "2024-2025"
  weekType?: 'blue' | 'green' | null; // For schools with alternating weeks
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Property;
  department?: string;
  permissions?: string[];
  lastLogin?: string;
}

// Additional collections
const bookingsCollection = 'bookings';
const timetablesCollection = 'timetables';
const usersCollection = 'users';
// Add to your existing firebase.ts file

// Booking CRUD Operations
export const addBooking = async (booking: Omit<Booking, 'id'>): Promise<string> => {
  try {
    const newBookingRef = doc(collection(db, bookingsCollection));
    const newBooking: Booking = {
      ...booking,
      id: newBookingRef.id,
    };
    await setDoc(newBookingRef, newBooking);
    return newBookingRef.id;
  } catch (error) {
    return handleFirestoreError(error, 'add booking');
  }
};

export const getBookingsByClassroom = async (classroomId: string): Promise<Booking[]> => {
  try {
    const q = query(collection(db, bookingsCollection), where('classroomId', '==', classroomId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as Booking);
  } catch (error) {
    return handleFirestoreError(error, 'fetch bookings by classroom');
  }
};

export const getBookingsByClassroomAndDate = async (
  classroomId: string, 
  date: string
): Promise<Booking[]> => {
  try {
    const q = query(
      collection(db, bookingsCollection),
      where('classroomId', '==', classroomId),
      where('date', '==', date)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as Booking);
  } catch (error) {
    return handleFirestoreError(error, 'fetch bookings by classroom and date');
  }
};

export const subscribeToBookings = (
  levelId: string,
  date: string,
  callback: (bookings: Booking[]) => void, 
  errorCallback?: (error: Error) => void
): () => void => {
  // Note: This assumes you have a way to get classroom IDs from levelId
  // In a real app, you might need to first get all classrooms for the level
  const q = query(
    collection(db, bookingsCollection),
    where('date', '==', date)
    // Add additional filtering as needed
  );
  
  return onSnapshot(
    q, 
    (snapshot) => {
      const bookings = snapshot.docs.map(doc => doc.data() as Booking);
      callback(bookings);
    },
    (error) => {
      console.error('Error in bookings subscription:', error);
      errorCallback?.(new Error('Failed to subscribe to bookings updates'));
    }
  );
};

// Timetable Operations
export const getTimetablesByClassroom = async (
  classroomId: string,
  dayOfWeek: number,
  weekType?: 'blue' | 'green' | null
): Promise<Timetable[]> => {
  try {
    let q = query(
      collection(db, timetablesCollection),
      where('classroomId', '==', classroomId),
      where('dayOfWeek', '==', dayOfWeek)
    );

    if (weekType) {
      q = query(q, where('weekType', '==', weekType));
    }

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as Timetable);
  } catch (error) {
    return handleFirestoreError(error, 'fetch timetables by classroom');
  }
};

// User Operations
export const getUserById = async (userId: string): Promise<User | null> => {
  try {
    const docRef = doc(db, usersCollection, userId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() as User : null;
  } catch (error) {
    return handleFirestoreError(error, 'fetch user by ID');
  }
};