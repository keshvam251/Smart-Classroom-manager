"use client"
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCourses } from '@/hooks/useCourses';
import { useDepartments } from '@/hooks/useDepartment';
import { User } from '@/types/user';
import { getUsersByRole } from '@/lib/firestore/user';

const HODDashboard = () => {
  const { user } = useAuth();
  const { courses } = useCourses();
  const { departments } = useDepartments();
  
  const [faculty, setFaculty] = useState<User[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filter states
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [selectedSemester, setSelectedSemester] = useState<number | ''>('');
  
  // Load faculty and students based on HOD's department
  useEffect(() => {
    const loadUsers = async () => {
      if (!user || !user.department) return;
      
      try {
        setLoading(true);
        setError(null);
        
        // Set default department filter to HOD's department
        setSelectedDepartment(user.department);
        
        // Load faculty from HOD's department
        const facultyData = await getUsersByRole('faculty', user.department);
        setFaculty(facultyData);
        
        // Load students from HOD's department
        const studentData = await getUsersByRole('student', user.department);
        setStudents(studentData);
      } catch (err) {
        setError('Failed to load users data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    loadUsers();
  }, [user]);
  
  // Filter faculty based on selected filters
  const filteredFaculty = faculty.filter(f => {
    if (selectedCourse && f.course !== selectedCourse) return false;
    if (selectedDepartment && f.department !== selectedDepartment) return false;
    return true;
  });
  
  // Filter students based on selected filters
  const filteredStudents = students.filter(s => {
    if (selectedCourse && s.course !== selectedCourse) return false;
    if (selectedDepartment && s.department !== selectedDepartment) return false;
    if (selectedSemester && s.currentSemester !== selectedSemester) return false;
    return true;
  });
  
  // Get unique course options from users
  const courseOptions = Array.from(
    new Set([...faculty, ...students]
      .map(u => u.course)
      .filter(Boolean) as string[]
    )
  );
  
  // Get unique semester options from students - FIXED
  const semesterOptions = Array.from(
    new Set(students
      .map(s => s.currentSemester)
      .filter((sem): sem is number => sem !== undefined && sem !== null)
    )
  ).sort((a, b) => a - b);
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">HOD Dashboard</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {/* Filters Section */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept.department_id} value={dept.dept_name}>
                  {dept.dept_name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Course
            </label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="">All Courses</option>
              {courseOptions.map(course => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Semester (Students)
            </label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value ? parseInt(e.target.value) : '')}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="">All Semesters</option>
              {semesterOptions.map(sem => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      
      {/* Faculty Section */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold mb-4">
          Faculty ({filteredFaculty.length})
        </h2>
        
        {filteredFaculty.length === 0 ? (
          <p className="text-gray-500">No faculty found with the selected filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Designation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Specialization
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Course
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredFaculty.map((faculty) => (
                  <tr key={faculty.uid}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {faculty.photoURL && (
                          <div className="flex-shrink-0 h-10 w-10">
                            <img
                              className="h-10 w-10 rounded-full"
                              src={faculty.photoURL}
                              alt={faculty.displayName || 'Faculty member'}
                            />
                          </div>
                        )}
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {faculty.displayName || 'No name'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {faculty.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {faculty.employeeId || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {faculty.designation || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {faculty.specialization || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {faculty.course || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      {/* Students Section */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold mb-4">
          Students ({filteredStudents.length})
        </h2>
        
        {filteredStudents.length === 0 ? (
          <p className="text-gray-500">No students found with the selected filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Roll Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Course
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Semester
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Section
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredStudents.map((student) => (
                  <tr key={student.uid}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {student.photoURL && (
                          <div className="flex-shrink-0 h-10 w-10">
                            <img
                              className="h-10 w-10 rounded-full"
                              src={student.photoURL}
                              alt={student.displayName || 'Student'}
                            />
                          </div>
                        )}
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {student.displayName || 'No name'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {student.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.rollNumber || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.course || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.currentSemester || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.section || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${student.studentStatus === 'regular' ? 'bg-green-100 text-green-800' : 
                          student.studentStatus === 'lateral' ? 'bg-blue-100 text-blue-800' : 
                          'bg-yellow-100 text-yellow-800'}`}>
                        {student.studentStatus || 'N/A'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default HODDashboard;