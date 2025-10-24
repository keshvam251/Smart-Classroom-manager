// components/RoleSpecificForm.tsx
import { useState, useEffect } from 'react';
import { User } from '@/types/user';
import { useAuth } from '@/context/AuthContext';
import { useCourses } from '@/hooks/useCourses';
import { useDepartments } from '@/hooks/useDepartment';
import { useSubjects } from '@/hooks/useSubjects';

interface RoleSpecificFormProps {
  user: User;
  isEditing: boolean;
  onUpdate: (updates: Partial<User>) => void;
}

const RoleSpecificForm = ({ user, isEditing, onUpdate }: RoleSpecificFormProps) => {
  const { hasRole } = useAuth();
  const { courses } = useCourses();
  const { departments } = useDepartments();
  const { subjects } = useSubjects();
  const [formData, setFormData] = useState<Partial<User>>({});

  // Filter departments based on user's role and permissions
  const availableDepartments = hasRole('admin') 
    ? departments 
    : departments.filter(dept => 
        user.managedDepartments?.includes(dept.dept_name) || 
        user.department === dept.dept_name
      );

  // Filter courses based on user's department
  const availableCourses = hasRole('admin') 
    ? courses 
    : courses.filter(course => 
        availableDepartments.some(dept => dept.course_id === course.course_id)
      );

  // Filter subjects based on user's department
  const availableSubjects = hasRole('admin') 
    ? subjects 
    : subjects.filter(subject => 
        availableDepartments.some(dept => 
          subject.department_ids.includes(dept.department_id)
        )
      );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      // Handle nested objects like teachingLoad.maxHoursPerWeek
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof User] as any) || {},
          [child]: value
        }
      }));
    } else if (name === 'qualifications' || name === 'timetablePreferences' || name === 'electives' || name === 'managedDepartments' || name === 'managingPrograms') {
      // Handle array fields
      const arrayValue = value.split(',').map(item => item.trim()).filter(item => item !== '');
      setFormData(prev => ({ ...prev, [name]: arrayValue }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = () => {
    onUpdate(formData);
    setFormData({});
  };

  // Helper function to safely join array values
  const safeJoin = (array: any[] | undefined | null, separator: string = ', '): string => {
    if (!Array.isArray(array)) return '';
    return array.filter(item => item !== null && item !== undefined).join(separator);
  };

  // Common fields for all roles (only allow editing specific fields)
  const renderCommonFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
        <input
          type="text"
          name="displayName"
          defaultValue={user.displayName || ''}
          onChange={handleChange}
          disabled={!isEditing}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
        <input
          type="tel"
          name="contactNumber"
          defaultValue={user.contactNumber || ''}
          onChange={handleChange}
          disabled={!isEditing}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
        />
      </div>
    </div>
  );

  // Faculty-specific fields (only allow editing specific fields)
  const renderFacultyFields = () => (
    <>
      <h3 className="text-lg font-medium text-gray-900 mt-6 mb-4">Faculty Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
          <input
            type="text"
            name="specialization"
            defaultValue={user.specialization || ''}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Qualifications (comma separated)</label>
          <input
            type="text"
            name="qualifications"
            defaultValue={safeJoin(user.qualifications)}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Office Room</label>
          <input
            type="text"
            name="officeRoom"
            defaultValue={user.officeRoom || ''}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Timetable Preferences (comma separated)</label>
          <input
            type="text"
            name="timetablePreferences"
            defaultValue={safeJoin(user.timetablePreferences)}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>
      </div>
    </>
  );

  // HOD-specific fields (only allow editing specific fields)
  const renderHodFields = () => (
    <>
      <h3 className="text-lg font-medium text-gray-900 mt-6 mb-4">HOD Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Managing Programs (comma separated)</label>
          <input
            type="text"
            name="managingPrograms"
            defaultValue={safeJoin(user.managingPrograms)}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>
      </div>
    </>
  );

  // Student-specific fields (only allow editing specific fields)
  const renderStudentFields = () => (
    <>
      <h3 className="text-lg font-medium text-gray-900 mt-6 mb-4">Student Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Guardian Contact</label>
          <input
            type="text"
            name="guardianContact"
            defaultValue={user.guardianContact || ''}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Electives (comma separated)</label>
          <input
            type="text"
            name="electives"
            defaultValue={safeJoin(user.electives)}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>
      </div>
    </>
  );

  // Admin-specific fields (only allow editing specific fields)
  const renderAdminFields = () => (
    <>
      <h3 className="text-lg font-medium text-gray-900 mt-6 mb-4">Admin Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Managed Departments (comma separated)</label>
          <input
            type="text"
            name="managedDepartments"
            defaultValue={safeJoin(user.managedDepartments)}
            onChange={handleChange}
            disabled={!isEditing}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>
      </div>
    </>
  );

  // Display-only fields for all roles
  const renderReadOnlyFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input
          type="email"
          value={user.email || ''}
          disabled
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
        <input
          type="text"
          value={user.role}
          disabled
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
        <select
          value={user.department || ''}
          disabled
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
        >
          <option value="">Select Department</option>
          {availableDepartments.map((dept) => (
            <option key={dept.department_id} value={dept.dept_name}>
              {dept.dept_name}
            </option>
          ))}
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
        <input
          type="text"
          value={user.designation || ''}
          disabled
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
        />
      </div>
      
      {hasRole(['faculty', 'hod']) && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID</label>
            <input
              type="text"
              value={user.employeeId || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years)</label>
            <input
              type="number"
              value={user.experienceYears || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Teaching Hours/Week</label>
            <input
              type="number"
              value={user.teachingLoad?.maxHoursPerWeek || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Leave Balance</label>
            <input
              type="number"
              value={user.leaveBalance || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
        </>
      )}
      
      {hasRole('hod') && user.hodSince && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">HOD Since</label>
          <input
            type="text"
            value={new Date(user.hodSince).toLocaleDateString()}
            disabled
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
          />
        </div>
      )}
      
      {hasRole('student') && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number</label>
            <input
              type="text"
              value={user.rollNumber || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Enrollment Year</label>
            <input
              type="number"
              value={user.enrollmentYear || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Program Level</label>
            <input
              type="text"
              value={user.programLevel || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
            <select
              value={user.course || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            >
              <option value="">Select Course</option>
              {availableCourses.map((course) => (
                <option key={course.course_id} value={course.course_name}>
                  {course.course_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Semester</label>
            <input
              type="number"
              value={user.currentSemester || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Batch</label>
            <input
              type="text"
              value={user.batch || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
            <input
              type="text"
              value={user.section || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Student Status</label>
            <input
              type="text"
              value={user.studentStatus || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Attendance (%)</label>
            <input
              type="number"
              value={user.attendence || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
        </>
      )}
      
      {hasRole('admin') && (
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={user.superAdmin || false}
            disabled
            className="h-4 w-4 text-blue-600 border-gray-300 rounded bg-gray-100"
          />
          <label className="ml-2 block text-sm text-gray-900">Super Admin</label>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Profile Information</h2>
      
      {renderCommonFields()}
      
      {/* Role-specific fields */}
      {hasRole(['faculty', 'hod']) && renderFacultyFields()}
      {hasRole('hod') && renderHodFields()}
      {hasRole('student') && renderStudentFields()}
      {hasRole('admin') && renderAdminFields()}
      
      {/* Read-only fields */}
      {renderReadOnlyFields()}
      
      {isEditing && (
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Save Changes
          </button>
        </div>
      )}
    </div>
  );
};

export default RoleSpecificForm;