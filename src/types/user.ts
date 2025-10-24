export interface User {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  
  // Role & Department
  role: 'admin' | 'hod' | 'faculty' | 'student';
  department?: string; // e.g. CSE, ECE, MBA
  designation?: string; // e.g. Professor, Asst. Prof., Dean, HOD, etc.

  // Account Management
  createdAt: Date;
  updatedAt: Date;
  status: 'active' | 'pending' | 'suspended';

  // ========================
  // Faculty / HOD Specific
  // ========================
  employeeId?: string; // Unique college employee number
  specialization?: string; // e.g. Data Structures, AI, Marketing
  qualifications?: string[]; // e.g. ["PhD", "M.Tech"]
  experienceYears?: number; // Teaching experience
  officeRoom?: string; // Room/office number
  contactNumber?: string;
  leaveBalance?: number; // No. of leaves available
  timetablePreferences?: string[]; // Preferred slots (like Mon 2nd hr free)

  // ========================
  // HOD Specific
  // ========================
  hodSince?: Date; // Date of appointment as HOD
  managingPrograms?: string[]; // e.g. ["B.Tech CSE", "M.Tech AI"]
  approvalPending?: number; // Count of pending timetable approvals

  // ========================
  // Student Specific
  // ========================
  rollNumber?: string;
  enrollmentYear?: number;
  programLevel?: 'UG' | 'PG'; // Undergrad / Postgrad
  course?: string; // e.g. "B.Tech CSE", "MBA"
  currentSemester?: number;
  batch?: string; // e.g. "2022-2026 Batch"
  section?: string; // e.g. A, B, C
  electives?: string[]; // e.g. ["AI", "Cloud Computing"]
  guardianContact?: string;
  studentStatus?: 'regular' | 'lateral' | 'transfer';
  attendence?:number;

  // ========================
  // Admin Specific
  // ========================
  superAdmin?: boolean; // For system-level access
  managedDepartments?: string[]; // Departments this admin controls
  availability?: AvailabilityPreference;
  teachingLoad?: TeachingLoad;
  unavailableSlots?: UnavailableSlot[];
}

export interface AvailabilityPreference {
  [day: string]: { // 'monday', 'tuesday', etc.
    [timeSlot: string]: boolean; // '9-10', '10-11', etc.
  };
}

export interface TeachingLoad {
  maxHoursPerWeek: number;
  currentHours: number;
  preferredHours?: number;
}

export interface UnavailableSlot {
  id: string;
  date: string; // ISO date
  startTime: string;
  endTime: string;
  reason: string;
  isRecurring: boolean;
  recurringDays?: number[]; // 0-6 for Sunday-Saturday
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  hasRole: (requiredRole: User['role'] | User['role'][]) => boolean;
}

export interface SignUpData {
  email: string;
  password: string;
  role: string;
  displayName?: string;
  department?: string;
}

export interface PendingUser {
  id: string;
  email: string;
  password: string;
  role: "admin" | "hod" | "faculty" | "student";
  department?: string;
  createdAt: any;
  course?:string;
  designation?:string;
  specialization?:string;
}