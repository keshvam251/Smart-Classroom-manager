// components/admin/DepartmentFormDialog.tsx
'use client';

import { useState, useEffect } from 'react';
import { Department, DepartmentFormData } from '@/lib/firestore/department';
import { Course } from '@/lib/firestore/courses';
import { User } from '@/types/user';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AlertCircle, UserIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface DepartmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  department?: Department;
  courses: Course[];
  hodUsers: User[];
  hodLoading: boolean;
  hodError: string | null;
  onSubmit: (data: DepartmentFormData) => void;
  onCancel?: () => void;
}

export default function DepartmentFormDialog({ 
  open, 
  onOpenChange,
  department, 
  courses, 
  hodUsers, 
  hodLoading,
  hodError,
  onSubmit, 
  onCancel 
}: DepartmentFormDialogProps) {
  const [formData, setFormData] = useState<DepartmentFormData>({
    department_id: department?.department_id || 0,
    course_id: department?.course_id || 0,
    dept_name: department?.dept_name || '',
    faculty_count: department?.faculty_count || 0,
    hod_id: department?.hod_id || '',
    established_year: department?.established_year || new Date().getFullYear(),
    building_location: department?.building_location || '',
    contact_email: department?.contact_email || '',
    contact_phone: department?.contact_phone || '',
    about: department?.about || '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof DepartmentFormData, string>>>({});

  // Reset form when department changes or dialog opens/closes
  useEffect(() => {
    if (open) {
      setFormData({
        department_id: department?.department_id || 0,
        course_id: department?.course_id || 0,
        dept_name: department?.dept_name || '',
        faculty_count: department?.faculty_count || 0,
        hod_id: department?.hod_id || '',
        established_year: department?.established_year || new Date().getFullYear(),
        building_location: department?.building_location || '',
        contact_email: department?.contact_email || '',
        contact_phone: department?.contact_phone || '',
        about: department?.about || '',
      });
      setErrors({});
    }
  }, [department, open]);

  const handleChange = (field: keyof DepartmentFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when field is updated
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof DepartmentFormData, string>> = {};
    
    if (!formData.department_id || formData.department_id <= 0) {
      newErrors.department_id = 'Department ID is required and must be positive';
    }
    
    if (!formData.course_id || formData.course_id <= 0) {
      newErrors.course_id = 'Please select a course';
    }
    
    if (!formData.dept_name.trim()) {
      newErrors.dept_name = 'Department name is required';
    }
    
    if (!formData.hod_id) {
      newErrors.hod_id = 'Please select a Head of Department';
    }
    
    if (!formData.contact_email || !/\S+@\S+\.\S+/.test(formData.contact_email)) {
      newErrors.contact_email = 'Valid email is required';
    }
    
    if (!formData.contact_phone.trim()) {
      newErrors.contact_phone = 'Contact phone is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {department ? 'Edit Department' : 'Add New Department'}
          </DialogTitle>
          <DialogDescription>
            {department 
              ? 'Update department information' 
              : 'Create a new department with the form below'
            }
          </DialogDescription>
        </DialogHeader>

        {hodError && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Error loading HOD users: {hodError}
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="department_id">Department ID *</Label>
              <Input
                id="department_id"
                type="number"
                value={formData.department_id}
                onChange={(e) => handleChange('department_id', parseInt(e.target.value) || 0)}
                className={errors.department_id ? 'border-red-500' : ''}
              />
              {errors.department_id && (
                <p className="text-red-500 text-sm">{errors.department_id}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="course_id">Course *</Label>
              <Select
                value={formData.course_id.toString()}
                onValueChange={(value) => handleChange('course_id', parseInt(value))}
              >
                <SelectTrigger className={errors.course_id ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.course_id} value={course.course_id.toString()}>
                      {course.course_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.course_id && (
                <p className="text-red-500 text-sm">{errors.course_id}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dept_name">Department Name *</Label>
            <Input
              id="dept_name"
              value={formData.dept_name}
              onChange={(e) => handleChange('dept_name', e.target.value)}
              className={errors.dept_name ? 'border-red-500' : ''}
            />
            {errors.dept_name && (
              <p className="text-red-500 text-sm">{errors.dept_name}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="faculty_count">Faculty Count</Label>
              <Input
                id="faculty_count"
                type="number"
                value={formData.faculty_count}
                onChange={(e) => handleChange('faculty_count', parseInt(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="established_year">Established Year</Label>
              <Input
                id="established_year"
                type="number"
                min="1900"
                max={new Date().getFullYear()}
                value={formData.established_year}
                onChange={(e) => handleChange('established_year', parseInt(e.target.value) || new Date().getFullYear())}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hod_id">Head of Department *</Label>
            {hodLoading ? (
              <div className="flex items-center text-sm text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
                Loading HOD users...
              </div>
            ) : (
              <Select
                value={formData.hod_id}
                onValueChange={(value) => handleChange('hod_id', value)}
              >
                <SelectTrigger className={errors.hod_id ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select HOD" />
                </SelectTrigger>
                <SelectContent>
                  {hodUsers.length > 0 ? (
                    hodUsers.map((user) => (
                      <SelectItem key={user.uid} value={user.uid}>
                        <div className="flex items-center">
                          <UserIcon className="h-4 w-4 mr-2" />
                          {user.displayName || user.email}
                          {user.department && ` - ${user.department}`}
                        </div>
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-hod" disabled>
                      No HOD users found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            )}
            {errors.hod_id && (
              <p className="text-red-500 text-sm">{errors.hod_id}</p>
            )}
            {hodUsers.length === 0 && !hodLoading && (
              <p className="text-yellow-600 text-sm">
                No users with HOD role found. Please create HOD users first.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="building_location">Building Location</Label>
            <Input
              id="building_location"
              value={formData.building_location}
              onChange={(e) => handleChange('building_location', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contact_email">Contact Email *</Label>
              <Input
                id="contact_email"
                type="email"
                value={formData.contact_email}
                onChange={(e) => handleChange('contact_email', e.target.value)}
                className={errors.contact_email ? 'border-red-500' : ''}
              />
              {errors.contact_email && (
                <p className="text-red-500 text-sm">{errors.contact_email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact_phone">Contact Phone *</Label>
              <Input
                id="contact_phone"
                value={formData.contact_phone}
                onChange={(e) => handleChange('contact_phone', e.target.value)}
                className={errors.contact_phone ? 'border-red-500' : ''}
              />
              {errors.contact_phone && (
                <p className="text-red-500 text-sm">{errors.contact_phone}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="about">About Department</Label>
            <Textarea
              id="about"
              rows={4}
              value={formData.about}
              onChange={(e) => handleChange('about', e.target.value)}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={hodLoading}>
              {department ? 'Update Department' : 'Create Department'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}