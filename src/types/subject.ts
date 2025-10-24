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
   syllabus_link: string | undefined;      // New optional field
  created_at: Date;           
  updated_at: Date;            
}

export interface SubjectFormData {
  subject_id: number;
  subject_name: string;
  subject_code: string;
  course_level: "UG" | "PG";
  year: number;
  semester: number;
  department_ids: number[];
  credits: number;
   syllabus_link: string | undefined;     // New optional field
}