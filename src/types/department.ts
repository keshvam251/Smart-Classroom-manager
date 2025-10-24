

export interface Department {
  department_id: number;        
  course_id: number;            
  dept_name: string;            
  faculty_count: number;        
  hod_id: number;               
  established_year: number;    
  building_location: string;    
  contact_email: string;        
  contact_phone: string;        
  about?: string;               
  created_at: Date;             
  updated_at: Date;             
}
