// components/admin/SubjectFormDialog.tsx
'use client';

import { useState, useEffect } from 'react';
import { Subject, SubjectFormData } from '@/lib/firestore/subjects';
import { Department } from '@/lib/firestore/department';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { AlertCircle, Plus, Trash2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';

interface SubjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject?: Subject;
  departments: Department[];
  onSubmit: (data: SubjectFormData) => void;
  onCancel?: () => void;
}

export default function SubjectFormDialog({ 
  open, 
  onOpenChange,
  subject, 
  departments, 
  onSubmit, 
  onCancel 
}: SubjectFormDialogProps) {
  const [formData, setFormData] = useState<SubjectFormData>({
    subject_id: subject?.subject_id || 0,
    subject_name: subject?.subject_name || '',
    subject_code: subject?.subject_code || '',
    course_level: subject?.course_level || 'UG',
    year: subject?.year || 1,
    semester: subject?.semester || 1,
    department_ids: subject?.department_ids || [],
    credits: subject?.credits || 0,
    syllabus_link: subject?.syllabus_link || '', // Initialize as empty string
  });

  const [errors, setErrors] = useState<Partial<Record<keyof SubjectFormData, string>>>({});
  const [customYears, setCustomYears] = useState<number[]>([1, 2, 3, 4]);
  const [customSemesters, setCustomSemesters] = useState<number[]>([1, 2, 3, 4, 5, 6, 7, 8]);
  const [showCustomYearInput, setShowCustomYearInput] = useState(false);
  const [showCustomSemesterInput, setShowCustomSemesterInput] = useState(false);
  const [newYear, setNewYear] = useState('');
  const [newSemester, setNewSemester] = useState('');

  // Reset form when subject changes or dialog opens/closes
  useEffect(() => {
    if (open) {
      setFormData({
        subject_id: subject?.subject_id || 0,
        subject_name: subject?.subject_name || '',
        subject_code: subject?.subject_code || '',
        course_level: subject?.course_level || 'UG',
        year: subject?.year || 1,
        semester: subject?.semester || 1,
        department_ids: subject?.department_ids || [],
        credits: subject?.credits || 0,
        syllabus_link: subject?.syllabus_link || '', // Reset syllabus_link
      });
      setErrors({});
      setShowCustomYearInput(false);
      setShowCustomSemesterInput(false);
      setNewYear('');
      setNewSemester('');
    }
  }, [subject, open]);

  const handleChange = (field: keyof SubjectFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when field is updated
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleDepartmentToggle = (departmentId: number) => {
    setFormData(prev => {
      const newDepartmentIds = prev.department_ids.includes(departmentId)
        ? prev.department_ids.filter(id => id !== departmentId)
        : [...prev.department_ids, departmentId];
      
      return { ...prev, department_ids: newDepartmentIds };
    });
  };

  const addCustomYear = () => {
    const yearNum = parseInt(newYear);
    if (!isNaN(yearNum) && yearNum > 0 && !customYears.includes(yearNum)) {
      const updatedYears = [...customYears, yearNum].sort((a, b) => a - b);
      setCustomYears(updatedYears);
      setNewYear('');
      setShowCustomYearInput(false);
    }
  };

  const removeCustomYear = (year: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (customYears.length > 1) {
      const updatedYears = customYears.filter(y => y !== year);
      setCustomYears(updatedYears);
      
      // If the currently selected year is being removed, select the first available year
      if (formData.year === year) {
        handleChange('year', updatedYears[0]);
      }
    }
  };

  const addCustomSemester = () => {
    const semesterNum = parseInt(newSemester);
    if (!isNaN(semesterNum) && semesterNum > 0 && !customSemesters.includes(semesterNum)) {
      const updatedSemesters = [...customSemesters, semesterNum].sort((a, b) => a - b);
      setCustomSemesters(updatedSemesters);
      setNewSemester('');
      setShowCustomSemesterInput(false);
    }
  };

  const removeCustomSemester = (semester: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (customSemesters.length > 1) {
      const updatedSemesters = customSemesters.filter(s => s !== semester);
      setCustomSemesters(updatedSemesters);
      
      // If the currently selected semester is being removed, select the first available semester
      if (formData.semester === semester) {
        handleChange('semester', updatedSemesters[0]);
      }
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof SubjectFormData, string>> = {};
    
    if (!formData.subject_id || formData.subject_id <= 0) {
      newErrors.subject_id = 'Subject ID is required and must be positive';
    }
    
    if (!formData.subject_name.trim()) {
      newErrors.subject_name = 'Subject name is required';
    }
    
    if (!formData.subject_code.trim()) {
      newErrors.subject_code = 'Subject code is required';
    }
    
    if (!formData.course_level) {
      newErrors.course_level = 'Course level is required';
    }
    
    if (!formData.year || formData.year <= 0) {
      newErrors.year = 'Year is required and must be positive';
    }
    
    if (!formData.semester || formData.semester <= 0) {
      newErrors.semester = 'Semester is required and must be positive';
    }
    
    if (formData.department_ids.length === 0) {
      newErrors.department_ids = 'At least one department must be selected';
    }
    
    if (!formData.credits || formData.credits <= 0) {
      newErrors.credits = 'Credits are required and must be positive';
    }

    // Validate syllabus_link format if provided and not empty
    if (formData.syllabus_link && formData.syllabus_link.trim() !== '') {
      try {
        new URL(formData.syllabus_link);
      } catch {
        newErrors.syllabus_link = 'Please enter a valid URL';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      // Prepare data for submission - convert empty string to undefined
      const submitData: SubjectFormData = {
        ...formData,
        syllabus_link: formData.syllabus_link?.trim() === '' ? undefined : formData.syllabus_link
      };
      onSubmit(submitData);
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
      <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto">
        <DialogHeader className="pb-2">
          <DialogTitle className="text-2xl">
            {subject ? 'Edit Subject' : 'Add New Subject'}
          </DialogTitle>
          <DialogDescription>
            {subject 
              ? 'Update subject information' 
              : 'Create a new subject with the form below'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="subject_id" className="font-medium">Subject ID *</Label>
              <Input
                id="subject_id"
                type="number"
                min="1"
                value={formData.subject_id}
                onChange={(e) => handleChange('subject_id', parseInt(e.target.value) || 0)}
                className={errors.subject_id ? 'border-red-500' : ''}
              />
              {errors.subject_id && (
                <p className="text-red-500 text-sm mt-1">{errors.subject_id}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject_code" className="font-medium">Subject Code *</Label>
              <Input
                id="subject_code"
                value={formData.subject_code}
                onChange={(e) => handleChange('subject_code', e.target.value.toUpperCase())}
                className={errors.subject_code ? 'border-red-500' : ''}
                placeholder="e.g., CS101"
              />
              {errors.subject_code && (
                <p className="text-red-500 text-sm mt-1">{errors.subject_code}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject_name" className="font-medium">Subject Name *</Label>
            <Input
              id="subject_name"
              value={formData.subject_name}
              onChange={(e) => handleChange('subject_name', e.target.value)}
              className={errors.subject_name ? 'border-red-500' : ''}
              placeholder="e.g., Introduction to Programming"
            />
            {errors.subject_name && (
              <p className="text-red-500 text-sm mt-1">{errors.subject_name}</p>
            )}
          </div>

          {/* Syllabus Link Field */}
          <div className="space-y-2">
            <Label htmlFor="syllabus_link" className="font-medium">
              Syllabus Link
              <span className="text-muted-foreground font-normal ml-1">(optional)</span>
            </Label>
            <Input
              id="syllabus_link"
              type="url"
              value={formData.syllabus_link || ''}
              onChange={(e) => handleChange('syllabus_link', e.target.value)}
              className={errors.syllabus_link ? 'border-red-500' : ''}
              placeholder="https://example.com/syllabus.pdf"
            />
            {errors.syllabus_link && (
              <p className="text-red-500 text-sm mt-1">{errors.syllabus_link}</p>
            )}
            <p className="text-sm text-muted-foreground">
              Provide a link to the subject syllabus PDF or document
            </p>
          </div>

          {/* Improved grid layout for the 4 fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left column */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="course_level" className="font-medium">Course Level *</Label>
                <Select
                  value={formData.course_level}
                  onValueChange={(value: "UG" | "PG") => handleChange('course_level', value)}
                >
                  <SelectTrigger className={errors.course_level ? 'border-red-500' : ''}>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UG">Undergraduate</SelectItem>
                    <SelectItem value="PG">Postgraduate</SelectItem>
                  </SelectContent>
                </Select>
                {errors.course_level && (
                  <p className="text-red-500 text-sm mt-1">{errors.course_level}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="year" className="font-medium">Year *</Label>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm" 
                    className="h-7 px-2 text-xs"
                    onClick={() => setShowCustomYearInput(!showCustomYearInput)}
                  >
                    <Plus className="h-3 w-3 mr-1" /> {showCustomYearInput ? 'Cancel' : 'Add Year'}
                  </Button>
                </div>
                
                {showCustomYearInput ? (
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min="1"
                      value={newYear}
                      onChange={(e) => setNewYear(e.target.value)}
                      placeholder="Enter year"
                      className="flex-1"
                    />
                    <Button 
                      type="button" 
                      size="sm" 
                      onClick={addCustomYear}
                      disabled={!newYear || isNaN(parseInt(newYear))}
                    >
                      Add
                    </Button>
                  </div>
                ) : (
                  <Select
                    value={formData.year.toString()}
                    onValueChange={(value) => handleChange('year', parseInt(value))}
                  >
                    <SelectTrigger className={errors.year ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      {customYears.map(year => (
                        <SelectItem key={year} value={year.toString()} className="flex justify-between items-center">
                          <span>Year {year}</span>
                          {year > 4 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 ml-2 text-muted-foreground hover:text-destructive"
                              onClick={(e) => removeCustomYear(year, e)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {errors.year && (
                  <p className="text-red-500 text-sm mt-1">{errors.year}</p>
                )}
              </div>
            </div>

            {/* Right column */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="semester" className="font-medium">Semester *</Label>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm" 
                    className="h-7 px-2 text-xs"
                    onClick={() => setShowCustomSemesterInput(!showCustomSemesterInput)}
                  >
                    <Plus className="h-3 w-3 mr-1" /> {showCustomSemesterInput ? 'Cancel' : 'Add Semester'}
                  </Button>
                </div>
                
                {showCustomSemesterInput ? (
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min="1"
                      value={newSemester}
                      onChange={(e) => setNewSemester(e.target.value)}
                      placeholder="Enter semester"
                      className="flex-1"
                    />
                    <Button 
                      type="button" 
                      size="sm" 
                      onClick={addCustomSemester}
                      disabled={!newSemester || isNaN(parseInt(newSemester))}
                    >
                      Add
                    </Button>
                  </div>
                ) : (
                  <Select
                    value={formData.semester.toString()}
                    onValueChange={(value) => handleChange('semester', parseInt(value))}
                  >
                    <SelectTrigger className={errors.semester ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select semester" />
                    </SelectTrigger>
                    <SelectContent>
                      {customSemesters.map(semester => (
                        <SelectItem key={semester} value={semester.toString()} className="flex justify-between items-center">
                          <span>Semester {semester}</span>
                          {semester > 8 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 ml-2 text-muted-foreground hover:text-destructive"
                              onClick={(e) => removeCustomSemester(semester, e)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {errors.semester && (
                  <p className="text-red-500 text-sm mt-1">{errors.semester}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="credits" className="font-medium">Credits *</Label>
                <Input
                  id="credits"
                  type="number"
                  min="0"
                  step="0.5"
                  value={formData.credits}
                  onChange={(e) => handleChange('credits', parseFloat(e.target.value) || 0)}
                  className={errors.credits ? 'border-red-500' : ''}
                />
                {errors.credits && (
                  <p className="text-red-500 text-sm mt-1">{errors.credits}</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="departments" className="font-medium">Departments *</Label>
            {errors.department_ids && (
              <Alert variant="destructive" className="py-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.department_ids}</AlertDescription>
              </Alert>
            )}
            <Card>
              <CardContent className="p-4 max-h-60 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {departments.map((department) => (
                    <div key={department.department_id} className="flex items-center space-x-2 p-2 rounded-md border hover:bg-muted/50">
                      <Checkbox
                        id={`dept-${department.department_id}`}
                        checked={formData.department_ids.includes(department.department_id)}
                        onCheckedChange={() => handleDepartmentToggle(department.department_id)}
                      />
                      <label
                        htmlFor={`dept-${department.department_id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                      >
                        {department.dept_name} (ID: {department.department_id})
                      </label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit">
              {subject ? 'Update Subject' : 'Create Subject'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}