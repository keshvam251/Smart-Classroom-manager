// app/admin/courses/settings/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, BookOpen, GraduationCap, Calendar, University, Users, Award, X } from 'lucide-react';
import { useCourses } from '@/hooks/useCourses';
import { Course, CourseFormData } from '@/lib/firestore/courses';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function CourseSettingsPage() {
  const { courses, loading, error, createCourse, editCourse, removeCourse } = useCourses();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCourse, setCurrentCourse] = useState<Course | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState<CourseFormData>({
    course_name: '',
    course_level: 'UG',
    duration_years: 3,
    total_semesters: 6,
    affiliated_university: '',
    no_of_seats_available: 60,
    eligibility: '',
    description: '',
  });

  useEffect(() => {
    if (currentCourse) {
      setFormData({
        course_name: currentCourse.course_name,
        course_level: currentCourse.course_level,
        duration_years: currentCourse.duration_years,
        total_semesters: currentCourse.total_semesters,
        affiliated_university: currentCourse.affiliated_university,
        no_of_seats_available: currentCourse.no_of_seats_available,
        eligibility: currentCourse.eligibility,
        description: currentCourse.description || '',
      });
    }
  }, [currentCourse]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'duration_years' || name === 'total_semesters' || name === 'no_of_seats_available' 
        ? Number(value) 
        : value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: name === 'course_level' ? value as "UG" | "PG" | "PhD" : value,
    }));
  };

  const resetForm = () => {
    setFormData({
      course_name: '',
      course_level: 'UG',
      duration_years: 3,
      total_semesters: 6,
      affiliated_university: '',
      no_of_seats_available: 60,
      eligibility: '',
      description: '',
    });
    setCurrentCourse(null);
    setIsEditing(false);
  };

  const openDialog = (course?: Course) => {
    if (course) {
      setCurrentCourse(course);
      setIsEditing(true);
    } else {
      resetForm();
      setIsEditing(false);
    }
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setTimeout(() => resetForm(), 300); // Delay reset to allow animation to complete
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (isEditing && currentCourse) {
        // Find the document ID for the course we're editing
        const courseDocId = Object.entries(courses).find(([_, course]) => 
          course.course_id === currentCourse.course_id
        )?.[0];
        
        if (courseDocId) {
          const success = await editCourse(courseDocId, formData);
          if (success) {
            toast.success("Course updated successfully");
            closeDialog();
          }
        }
      } else {
        const success = await createCourse(formData);
        if (success) {
          toast.success("Course created successfully");
          closeDialog();
        }
      }
    } catch (err) {
      toast.error("Failed to save course");
    }
  };

  const handleDeleteClick = (courseId: number) => {
    // Find the document ID for the course we want to delete
    const courseDocId = Object.entries(courses).find(([_, course]) => 
      course.course_id === courseId
    )?.[0];
    
    if (courseDocId) {
      setCourseToDelete(courseDocId);
      setDeleteDialogOpen(true);
    }
  };

  const confirmDelete = async () => {
    if (courseToDelete) {
      const success = await removeCourse(courseToDelete);
      if (success) {
        toast.success("Course deleted successfully");
      }
      setDeleteDialogOpen(false);
      setCourseToDelete(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Course Management</h1>
        <Button onClick={() => openDialog()} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add New Course
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>All Courses</CardTitle>
            <CardDescription>
              Manage existing courses and their details
            </CardDescription>
          </CardHeader>
          <CardContent>
            {courses.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No courses yet</h3>
                <p className="text-muted-foreground mt-2">
                  Get started by creating your first course.
                </p>
                <Button onClick={() => openDialog()} className="mt-4">
                  Create Course
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {courses.map((course) => (
                  <motion.div
                    key={course.course_id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col justify-between p-4 border rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <div className="p-2 bg-primary/10 rounded-full">
                          <GraduationCap className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDialog(course)}
                            className="h-8 w-8"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteClick(course.course_id)}
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <h3 className="font-semibold text-lg mb-2">{course.course_name}</h3>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Award className="h-4 w-4" />
                          <span className="capitalize">
                            {course.course_level === 'UG' ? 'Undergraduate' : 
                             course.course_level === 'PG' ? 'Postgraduate' : 'Doctorate'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>{course.duration_years} years ({course.total_semesters} semesters)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <University className="h-4 w-4" />
                          <span className="truncate">{course.affiliated_university}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <span>{course.no_of_seats_available} seats available</span>
                        </div>
                      </div>
                      
                      {course.description && (
                        <div className="mt-3 pt-3 border-t">
                          <p className="text-sm line-clamp-2">{course.description}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="mt-4 pt-3 border-t">
                      <p className="text-sm font-medium">Eligibility:</p>
                      <p className="text-sm text-muted-foreground">{course.eligibility}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Course Form Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{isEditing ? 'Edit Course' : 'Add New Course'}</span>
              <Button variant="ghost" size="icon" onClick={closeDialog} className="h-8 w-8">
                {/* <X className="h-4 w-4" /> */}
              </Button>
            </DialogTitle>
            <DialogDescription>
              {isEditing 
                ? 'Update the course details below' 
                : 'Fill in the details to create a new course'
              }
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="course_name">Course Name *</Label>
              <Input
                id="course_name"
                name="course_name"
                value={formData.course_name}
                onChange={handleInputChange}
                placeholder="e.g., Bachelor of Computer Science"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="course_level">Course Level *</Label>
              <Select
                value={formData.course_level}
                onValueChange={(value) => handleSelectChange('course_level', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select course level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UG">Undergraduate (UG)</SelectItem>
                  <SelectItem value="PG">Postgraduate (PG)</SelectItem>
                  <SelectItem value="PhD">Doctorate (PhD)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration_years">Duration (Years) *</Label>
                <Input
                  id="duration_years"
                  name="duration_years"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.duration_years}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="total_semesters">Total Semesters *</Label>
                <Input
                  id="total_semesters"
                  name="total_semesters"
                  type="number"
                  min="1"
                  max="20"
                  value={formData.total_semesters}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="affiliated_university">Affiliated University *</Label>
              <Input
                id="affiliated_university"
                name="affiliated_university"
                value={formData.affiliated_university}
                onChange={handleInputChange}
                placeholder="e.g., University of Example"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="no_of_seats_available">Available Seats *</Label>
              <Input
                id="no_of_seats_available"
                name="no_of_seats_available"
                type="number"
                min="1"
                value={formData.no_of_seats_available}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="eligibility">Eligibility Criteria *</Label>
              <Textarea
                id="eligibility"
                name="eligibility"
                value={formData.eligibility}
                onChange={handleInputChange}
                placeholder="e.g., 10+2 with 60% marks"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Course overview and objectives..."
                rows={3}
              />
            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-4">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit">
                {isEditing ? 'Update Course' : 'Create Course'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the course
              and remove all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}