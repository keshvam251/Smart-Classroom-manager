// components/UserRoleForm.tsx
import { useState } from 'react';
import { User } from '@/types/user';

interface UserRoleFormProps {
  user: User;
  onUpdate: (updates: Partial<User>) => void;
}

const UserRoleForm = ({ user, onUpdate }: UserRoleFormProps) => {
  const [formData, setFormData] = useState<Partial<User>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    if (name.includes('.')) {
      // Handle nested objects like teachingLoad.maxHoursPerWeek
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof User] as any) || {},
          [child]: type === 'number' ? Number(value) : value
        }
      }));
    } else if (name === 'qualifications' || name === 'timetablePreferences' || 
               name === 'electives' || name === 'managedDepartments' || 
               name === 'managingPrograms') {
      // Handle array fields
      const arrayValue = value.split(',').map(item => item.trim()).filter(item => item !== '');
      setFormData(prev => ({ ...prev, [name]: arrayValue }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setFormData(prev => ({ ...prev, [name]: Number(value) }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = () => {
    onUpdate(formData);
  };

  // Helper function to safely join array values
  const safeJoin = (array: any[] | undefined | null, separator: string = ', '): string => {
    if (!Array.isArray(array)) return '';
    return array.filter(item => item !== null && item !== undefined).join(separator);
  };

  // Common fields for all roles
  const renderCommonFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
        <input
          type="text"
          name="displayName"
          defaultValue={user.displayName || ''}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
        <select
          name="department"
          defaultValue={user.department || ''}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select Department</option>
          <option value="CSE">Computer Science</option>
          <option value="ECE">Electronics & Communication</option>
          <option value="MBA">Business Administration</option>
          <option value="ME">Mechanical Engineering</option>
          <option value="CE">Civil Engineering</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
        <input
          type="text"
          name="designation"
          defaultValue={user.designation || ''}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
        <input
          type="tel"
          name="contactNumber"
          defaultValue={user.contactNumber || ''}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
        <select
          name="status"
          defaultValue={user.status || 'active'}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>
    </div>
  );

  // Faculty-specific fields
  const renderFacultyFields = () => (
    <>
      <h3 className="text-lg font-medium text-gray-900 mt-6 mb-4">Faculty Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID</label>
          <input
            type="text"
            name="employeeId"
            defaultValue={user.employeeId || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
          <input
            type="text"
            name="specialization"
            defaultValue={user.specialization || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Qualifications (comma separated)</label>
          <input
            type="text"
            name="qualifications"
            defaultValue={safeJoin(user.qualifications)}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years)</label>
          <input
            type="number"
            name="experienceYears"
            defaultValue={user.experienceYears || 0}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Max Teaching Hours/Week</label>
          <input
            type="number"
            name="teachingLoad.maxHoursPerWeek"
            defaultValue={user.teachingLoad?.maxHoursPerWeek || 0}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Current Teaching Hours</label>
          <input
            type="number"
            name="teachingLoad.currentHours"
            defaultValue={user.teachingLoad?.currentHours || 0}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Office Room</label>
          <input
            type="text"
            name="officeRoom"
            defaultValue={user.officeRoom || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Leave Balance</label>
          <input
            type="number"
            name="leaveBalance"
            defaultValue={user.leaveBalance || 0}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Timetable Preferences (comma separated)</label>
          <input
            type="text"
            name="timetablePreferences"
            defaultValue={safeJoin(user.timetablePreferences)}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </>
  );

  // HOD-specific fields
  const renderHodFields = () => (
    <>
      <h3 className="text-lg font-medium text-gray-900 mt-6 mb-4">HOD Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">HOD Since</label>
          <input
            type="date"
            name="hodSince"
            defaultValue={user.hodSince ? new Date(user.hodSince).toISOString().split('T')[0] : ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Managing Programs (comma separated)</label>
          <input
            type="text"
            name="managingPrograms"
            defaultValue={safeJoin(user.managingPrograms)}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Approval Pending Count</label>
          <input
            type="number"
            name="approvalPending"
            defaultValue={user.approvalPending || 0}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </>
  );

  // Student-specific fields
  const renderStudentFields = () => (
    <>
      <h3 className="text-lg font-medium text-gray-900 mt-6 mb-4">Student Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number</label>
          <input
            type="text"
            name="rollNumber"
            defaultValue={user.rollNumber || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Enrollment Year</label>
          <input
            type="number"
            name="enrollmentYear"
            defaultValue={user.enrollmentYear || new Date().getFullYear()}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Program Level</label>
          <select
            name="programLevel"
            defaultValue={user.programLevel || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Level</option>
            <option value="UG">Undergraduate</option>
            <option value="PG">Postgraduate</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
          <input
            type="text"
            name="course"
            defaultValue={user.course || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Current Semester</label>
          <input
            type="number"
            name="currentSemester"
            defaultValue={user.currentSemester || 1}
            onChange={handleChange}
            min="1"
            max="8"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Batch</label>
          <input
            type="text"
            name="batch"
            defaultValue={user.batch || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
          <input
            type="text"
            name="section"
            defaultValue={user.section || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Electives (comma separated)</label>
          <input
            type="text"
            name="electives"
            defaultValue={safeJoin(user.electives)}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Guardian Contact</label>
          <input
            type="text"
            name="guardianContact"
            defaultValue={user.guardianContact || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Student Status</label>
          <select
            name="studentStatus"
            defaultValue={user.studentStatus || 'regular'}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="regular">Regular</option>
            <option value="lateral">Lateral</option>
            <option value="transfer">Transfer</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Attendance (%)</label>
          <input
            type="number"
            name="attendence"
            defaultValue={user.attendence || 0}
            onChange={handleChange}
            min="0"
            max="100"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </>
  );

  // Admin-specific fields
  const renderAdminFields = () => (
    <>
      <h3 className="text-lg font-medium text-gray-900 mt-6 mb-4">Admin Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-center">
          <input
            type="checkbox"
            name="superAdmin"
            defaultChecked={user.superAdmin || false}
            onChange={handleChange}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label className="ml-2 block text-sm text-gray-900">Super Admin</label>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Managed Departments (comma separated)</label>
          <input
            type="text"
            name="managedDepartments"
            defaultValue={safeJoin(user.managedDepartments)}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </>
  );

  return (
    <div className="bg-white rounded-lg">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">User Profile Information</h2>
      
      {renderCommonFields()}
      
      {/* Role-specific fields */}
      {(user.role === 'faculty' || user.role === 'hod') && renderFacultyFields()}
      {user.role === 'hod' && renderHodFields()}
      {user.role === 'student' && renderStudentFields()}
      {user.role === 'admin' && renderAdminFields()}
      
      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default UserRoleForm;