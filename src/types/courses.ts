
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
