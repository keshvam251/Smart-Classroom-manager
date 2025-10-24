// lib/firestore/timetable.ts
import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  writeBatch,
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase/firebasemain';
import { checkFacultyAvailability } from './availability';

export interface TimetableEntry {
  id: string;
  courseId: number;
  departmentId: number;
  semester: number;
  subjectId: number | null;
  teacherId: string | null;
  day: number;
  period: number;
  startTime: string;
  endTime: string;
  classroomId: string;
  classType: 'theory' | 'lab' | 'tutorial' | 'project';
  isRecurring: boolean;
  isBreak: boolean;
  breakTitle?: string;
  startDate: string;
  endDate: string;
  createdAt: Date;
  updatedAt: Date;
}

const timetableCollection = 'timetable';

// Genetic Algorithm for Timetable Generation
class TimetableGenerator {
  private populationSize: number;
  private maxGenerations: number;
  private mutationRate: number;
  private constraints: any;

  constructor(constraints: any) {
    this.populationSize = 50;
    this.maxGenerations = 1000;
    this.mutationRate = 0.1;
    this.constraints = constraints;
  }

  // Generate initial population
  private generatePopulation(subjects: any[], faculty: any[], classrooms: any[]): any[] {
    const population = [];
    
    for (let i = 0; i < this.populationSize; i++) {
      const timetable = this.generateIndividual(subjects, faculty, classrooms);
      population.push(timetable);
    }
    
    return population;
  }

  // Generate individual timetable
  private generateIndividual(subjects: any[], faculty: any[], classrooms: any[]): any {
    const timetable = [];
    const days = [0, 1, 2, 3, 4, 5]; // Monday to Saturday
    const periods = [1, 2, 3, 4, 5, 6, 7, 8];
    
    // Group classrooms by type
    const labClassrooms = classrooms.filter((c: any) => c.type === 'lab');
    const theoryClassrooms = classrooms.filter((c: any) => c.type === 'theory');
    
    for (const subject of subjects) {
      const requiredPeriods = subject.credits ? subject.credits * 2 : 2; // Default to 2 periods
      const subjectFaculty = faculty.filter((f: any) => 
        f.subjects?.includes(subject.subject_id) || 
        f.department === subject.department_id
      );
      
      for (let i = 0; i < requiredPeriods; i++) {
        const day = days[Math.floor(Math.random() * days.length)];
        const period = periods[Math.floor(Math.random() * periods.length)];
        
        const selectedFaculty = subjectFaculty.length > 0 
          ? subjectFaculty[Math.floor(Math.random() * subjectFaculty.length)]
          : null;
        
        const classroomType = subject.subject_name?.toLowerCase().includes('lab') ? 'lab' : 'theory';
        const availableClassrooms = classroomType === 'lab' ? labClassrooms : theoryClassrooms;
        const classroom = availableClassrooms.length > 0 
          ? availableClassrooms[Math.floor(Math.random() * availableClassrooms.length)]
          : null;
        
        timetable.push({
          subjectId: subject.subject_id,
          teacherId: selectedFaculty?.uid,
          classroomId: classroom?.id,
          classType: classroomType,
          day,
          period,
          startTime: this.getStartTime(period),
          endTime: this.getEndTime(period)
        });
      }
    }
    
    return timetable;
  }

  private getStartTime(period: number): string {
    const startTimes = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
    return startTimes[period - 1] || '09:00';
  }

  private getEndTime(period: number): string {
    const endTimes = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
    return endTimes[period - 1] || '10:00';
  }

  // Calculate fitness score
  private calculateFitness(timetable: any[]): number {
    let score = 1000; // Base score
    
    // Check for conflicts
    const conflicts = this.detectConflicts(timetable);
    score -= conflicts.length * 50;
    
    // Check constraints
    if (this.constraints.avoidBackToBack) {
      score += this.checkBackToBackConstraint(timetable);
    }
    
    if (this.constraints.balanceWorkload) {
      score += this.checkWorkloadBalance(timetable);
    }
    
    return Math.max(0, score);
  }

  private detectConflicts(timetable: any[]): any[] {
    const conflicts = [];
    
    // Check for faculty conflicts
    const facultySchedule: { [key: string]: Set<number> } = {};
    const classroomSchedule: { [key: string]: Set<number> } = {};
    
    for (const entry of timetable) {
      if (entry.teacherId) {
        const key = `${entry.teacherId}-${entry.day}-${entry.period}`;
        if (facultySchedule[key]) {
          conflicts.push({ type: 'faculty', entry });
        } else {
          facultySchedule[key] = new Set([entry.period]);
        }
      }
      
      if (entry.classroomId) {
        const key = `${entry.classroomId}-${entry.day}-${entry.period}`;
        if (classroomSchedule[key]) {
          conflicts.push({ type: 'classroom', entry });
        } else {
          classroomSchedule[key] = new Set([entry.period]);
        }
      }
    }
    
    return conflicts;
  }

  private checkBackToBackConstraint(timetable: any[]): number {
    let score = 0;
    const facultyDays: { [key: string]: Set<number> } = {};
    
    for (const entry of timetable) {
      if (entry.teacherId) {
        const key = `${entry.teacherId}-${entry.day}`;
        if (!facultyDays[key]) {
          facultyDays[key] = new Set();
        }
        facultyDays[key].add(entry.period);
      }
    }
    
    // Reward schedules with gaps between classes
    for (const key in facultyDays) {
      const periods = Array.from(facultyDays[key]).sort();
      for (let i = 1; i < periods.length; i++) {
        const gap = periods[i] - periods[i-1];
        if (gap > 1) score += 10; // Reward gaps
        if (gap === 1) score -= 5; // Penalize back-to-back
      }
    }
    
    return score;
  }

  private checkWorkloadBalance(timetable: any[]): number {
    const facultyWorkload: { [key: string]: number } = {};
    
    for (const entry of timetable) {
      if (entry.teacherId) {
        facultyWorkload[entry.teacherId] = (facultyWorkload[entry.teacherId] || 0) + 1;
      }
    }
    
    // Calculate variance in workload
    const workloads = Object.values(facultyWorkload);
    if (workloads.length === 0) return 0;
    
    const mean = workloads.reduce((a, b) => a + b) / workloads.length;
    const variance = workloads.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / workloads.length;
    
    return Math.max(0, 50 - variance * 10); // Reward balanced workloads
  }

  // Genetic algorithm operations
  public generate(
    subjects: any[], 
    faculty: any[], 
    classrooms: any[]
  ): { timetable: any[]; conflicts: any[]; fitness: number } {
    
    let population = this.generatePopulation(subjects, faculty, classrooms);
    let bestIndividual = population[0];
    let bestFitness = this.calculateFitness(bestIndividual);
    
    for (let generation = 0; generation < this.maxGenerations; generation++) {
      // Evaluate fitness
      const fitnessScores = population.map(ind => this.calculateFitness(ind));
      
      // Find best individual
      const bestIndex = fitnessScores.indexOf(Math.max(...fitnessScores));
      if (fitnessScores[bestIndex] > bestFitness) {
        bestIndividual = population[bestIndex];
        bestFitness = fitnessScores[bestIndex];
      }
      
      // Check for convergence
      if (bestFitness > 800 || generation === this.maxGenerations - 1) {
        break;
      }
      
      // Create new population through selection and crossover
      const newPopulation = [];
      for (let i = 0; i < this.populationSize; i++) {
        const parent1 = this.selectParent(population, fitnessScores);
        const parent2 = this.selectParent(population, fitnessScores);
        const child = this.crossover(parent1, parent2);
        const mutatedChild = this.mutate(child, subjects, faculty, classrooms);
        newPopulation.push(mutatedChild);
      }
      
      population = newPopulation;
    }
    
    const conflicts = this.detectConflicts(bestIndividual);
    
    return {
      timetable: bestIndividual,
      conflicts,
      fitness: bestFitness
    };
  }

  private selectParent(population: any[], fitnessScores: number[]): any {
    // Tournament selection
    const tournamentSize = 5;
    const tournament = [];
    
    for (let i = 0; i < tournamentSize; i++) {
      const randomIndex = Math.floor(Math.random() * population.length);
      tournament.push({ individual: population[randomIndex], fitness: fitnessScores[randomIndex] });
    }
    
    tournament.sort((a, b) => b.fitness - a.fitness);
    return tournament[0].individual;
  }

  private crossover(parent1: any[], parent2: any[]): any[] {
    const crossoverPoint = Math.floor(Math.random() * Math.min(parent1.length, parent2.length));
    return [...parent1.slice(0, crossoverPoint), ...parent2.slice(crossoverPoint)];
  }

  private mutate(individual: any[], subjects: any[], faculty: any[], classrooms: any[]): any[] {
    if (Math.random() > this.mutationRate) return individual;
    
    const mutated = [...individual];
    const mutationIndex = Math.floor(Math.random() * mutated.length);
    const entry = mutated[mutationIndex];
    
    // Mutate day or period
    if (Math.random() > 0.5) {
      entry.day = Math.floor(Math.random() * 6); // 0-5 (Mon-Sat)
    } else {
      entry.period = Math.floor(Math.random() * 8) + 1; // 1-8
      entry.startTime = this.getStartTime(entry.period);
      entry.endTime = this.getEndTime(entry.period);
    }
    
    return mutated;
  }
}

// Main generate timetable function
export const generateTimetable = async (generationData: any): Promise<{ 
  success: boolean; 
  generatedEntries: number; 
  conflicts: any[] 
}> => {
  try {
    const {
      courseId,
      departmentId,
      semester,
      algorithm,
      constraints
    } = generationData;

    // Mock data - replace with actual API calls
    const subjects: any[] = []; // Fetch subjects based on department and semester
    const faculty: any[] = []; // Fetch faculty based on department
    const classrooms: any[] = []; // Fetch available classrooms

    const generator = new TimetableGenerator(constraints);
    const result = generator.generate(subjects, faculty, classrooms);

    // Save generated timetable
    const batch = writeBatch(db);
    const entriesCollection = collection(db, timetableCollection);

    for (const entry of result.timetable) {
      const timetableEntry: Omit<TimetableEntry, 'id'> = {
        courseId,
        departmentId,
        semester,
        subjectId: entry.subjectId,
        teacherId: entry.teacherId,
        day: entry.day,
        period: entry.period,
        startTime: entry.startTime,
        endTime: entry.endTime,
        classroomId: entry.classroomId,
        classType: entry.classType as 'theory' | 'lab' | 'tutorial' | 'project',
        isRecurring: true,
        isBreak: false,
        startDate: new Date().toISOString(),
        endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const docRef = doc(entriesCollection);
      batch.set(docRef, timetableEntry);
    }

    await batch.commit();

    return {
      success: result.conflicts.length === 0,
      generatedEntries: result.timetable.length,
      conflicts: result.conflicts
    };

  } catch (error) {
    console.error('Error generating timetable:', error);
    throw new Error('Failed to generate timetable');
  }
};

// Get timetable entries
export const getTimetableEntries = async (
  courseId: number,
  departmentId: number,
  semester: number
): Promise<TimetableEntry[]> => {
  try {
    const q = query(
      collection(db, timetableCollection),
      where('courseId', '==', courseId),
      where('departmentId', '==', departmentId),
      where('semester', '==', semester)
    );
    
    const querySnapshot = await getDocs(q);
    const entries: TimetableEntry[] = [];
    
    querySnapshot.forEach((doc) => {
      entries.push({ id: doc.id, ...doc.data() } as TimetableEntry);
    });
    
    return entries;
  } catch (error) {
    console.error('Error getting timetable entries:', error);
    throw error;
  }
};

// Add timetable entry
export const addTimetableEntry = async (entry: Omit<TimetableEntry, 'id'>): Promise<string> => {
  try {
    const validation = await validateTimetableEntry(entry);
    
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.conflicts.join(', ')}`);
    }
    
    const docRef = await addDoc(collection(db, timetableCollection), entry);
    return docRef.id;
  } catch (error) {
    console.error('Error adding timetable entry:', error);
    throw error;
  }
};

// Update timetable entry
export const updateTimetableEntry = async (id: string, updates: Partial<TimetableEntry>): Promise<void> => {
  try {
    const entryRef = doc(db, timetableCollection, id);
    const existingEntry = await getDoc(entryRef);
    
    if (!existingEntry.exists()) {
      throw new Error('Timetable entry not found');
    }
    
    const updatedEntry = { ...existingEntry.data(), ...updates } as TimetableEntry;
    
    // Validate updated entry
    const validation = await validateTimetableEntry(updatedEntry, id);
    
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.conflicts.join(', ')}`);
    }
    
    await updateDoc(entryRef, {
      ...updates,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error updating timetable entry:', error);
    throw error;
  }
};

// Delete timetable entry
export const deleteTimetableEntry = async (id: string): Promise<void> => {
  try {
    const entryRef = doc(db, timetableCollection, id);
    await deleteDoc(entryRef);
  } catch (error) {
    console.error('Error deleting timetable entry:', error);
    throw error;
  }
};

// Upload timetable from CSV
export const uploadTimetableFromCSV = async (
  csvData: string,
  courseId: number,
  departmentId: number,
  semester: number,
  section: string = 'A'
): Promise<void> => {
  try {
    const lines = csvData.trim().split('\n');
    const headers = lines[0].split(',').map(header => header.trim());
    
    // Validate headers
    const expectedHeaders = ['day', 'period', 'startTime', 'endTime', 'subjectId', 'teacherId', 'classroomId', 'classType', 'isRecurring', 'isBreak', 'breakTitle'];
    const isValidHeaders = expectedHeaders.every(header => headers.includes(header));
    
    if (!isValidHeaders) {
      throw new Error('Invalid CSV format. Please use the provided template.');
    }

    const batch = writeBatch(db);
    const entriesCollection = collection(db, timetableCollection);
    
    // Process each line (skip header)
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const values = line.split(',').map(value => value.trim());
      const entryData: any = {};
      
      // Map CSV values to object properties
      headers.forEach((header, index) => {
        if (index < values.length) {
          entryData[header] = values[index];
        }
      });
      
      // Convert string values to appropriate types
      const day = parseInt(entryData.day);
      const period = parseInt(entryData.period);
      const subjectId = entryData.subjectId ? parseInt(entryData.subjectId) : null;
      const isRecurring = entryData.isRecurring === 'true';
      const isBreak = entryData.isBreak === 'true';
      const classType = entryData.classType as 'theory' | 'lab' | 'tutorial' | 'project';
      
      // Validate required fields
      if (isNaN(day) || isNaN(period)) {
        throw new Error(`Invalid day or period in line ${i + 1}`);
      }
      
      if (!isBreak && (!subjectId || !entryData.teacherId)) {
        throw new Error(`Missing subject or teacher for non-break entry in line ${i + 1}`);
      }
      
      if (isBreak && !entryData.breakTitle) {
        throw new Error(`Missing break title for break entry in line ${i + 1}`);
      }
      
      // Validate class type
      const validClassTypes = ['theory', 'lab', 'tutorial', 'project'];
      if (!isBreak && classType && !validClassTypes.includes(classType)) {
        throw new Error(`Invalid class type in line ${i + 1}`);
      }
      
      // Create timetable entry
      const timetableEntry: Omit<TimetableEntry, 'id'> = {
        courseId,
        departmentId,
        semester,
        day,
        period,
        startTime: entryData.startTime,
        endTime: entryData.endTime,
        subjectId,
        teacherId: entryData.teacherId || null,
        classroomId: entryData.classroomId || null,
        classType: isBreak ? 'theory' : classType, // Default to theory if break
        isRecurring,
        isBreak,
        breakTitle: entryData.breakTitle || null,
        startDate: new Date().toISOString(),
        endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Add to batch
      const docRef = doc(entriesCollection);
      batch.set(docRef, timetableEntry);
    }
    
    // Commit the batch
    await batch.commit();
    
  } catch (error) {
    console.error('Error uploading timetable from CSV:', error);
    throw error;
  }
};

// Validate timetable entry
export const validateTimetableEntry = async (
  entry: Omit<TimetableEntry, 'id'>,
  existingEntryId?: string
): Promise<{ valid: boolean; conflicts: string[] }> => {
  const conflicts: string[] = [];
  
  try {
    // Enhanced faculty availability check with detailed error messages
    if (!entry.isBreak && entry.teacherId) {
      const isAvailable = await checkFacultyAvailability(
        entry.teacherId,
        entry.day,
        `${entry.startTime}-${entry.endTime}`
      );
      
      if (!isAvailable) {
        conflicts.push('Faculty is already scheduled for another class at this time');
      }
    }
    
    // Enhanced classroom conflict detection
    if (!entry.isBreak && entry.classroomId) {
      const classroomQuery = query(
        collection(db, timetableCollection),
        where('classroomId', '==', entry.classroomId),
        where('day', '==', entry.day),
        where('startTime', '==', entry.startTime)
      );
      
      const querySnapshot = await getDocs(classroomQuery);
      const conflictingEntries = querySnapshot.docs.filter(doc => 
        doc.id !== existingEntryId
      );
      
      if (conflictingEntries.length > 0) {
        conflicts.push('Classroom is already booked at this time slot');
      }
    }
    
    // Enhanced faculty time conflict detection
    if (!entry.isBreak && entry.teacherId) {
      const facultyQuery = query(
        collection(db, timetableCollection),
        where('teacherId', '==', entry.teacherId),
        where('day', '==', entry.day),
        where('startTime', '==', entry.startTime)
      );
      
      const querySnapshot = await getDocs(facultyQuery);
      const conflictingEntries = querySnapshot.docs.filter(doc => 
        doc.id !== existingEntryId
      );
      
      if (conflictingEntries.length > 0) {
        conflicts.push('Faculty has conflicting class scheduled at this time');
      }
    }
    
    return {
      valid: conflicts.length === 0,
      conflicts
    };
  } catch (error) {
    console.error('Error validating timetable entry:', error);
    return {
      valid: false,
      conflicts: ['Error occurred during validation']
    };
  }
};