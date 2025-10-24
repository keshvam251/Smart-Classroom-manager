// app/admin/settings/department/page.tsx
'use client';

import { useState } from 'react';
import { Department, DepartmentFormData } from '@/lib/firestore/department';
import { useDepartments } from '@/hooks/useDepartment';
import { useCourses } from '@/hooks/useCourses';
import { useHodUsers } from '@/hooks/useHodUsers';
import DepartmentList from '@/components/admin/DepartmentList';
import DepartmentFormDialog from '@/components/admin/DepartmentDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, RefreshCw } from 'lucide-react';

export default function DepartmentManagementPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  
  const { departments, loading, error, createDepartment, editDepartment, removeDepartment, refreshDepartments } = useDepartments();
  const { courses, loading: coursesLoading } = useCourses();
  const { hodUsers, loading: hodLoading, error: hodError, refreshHodUsers } = useHodUsers();

  const handleCreateDepartment = async (data: DepartmentFormData) => {
    const success = await createDepartment(data);
    if (success) {
      setIsDialogOpen(false);
    }
  };

  const handleEditDepartment = async (id: string, data: Partial<DepartmentFormData>) => {
    const success = await editDepartment(id, data);
    if (success) {
      setEditingDepartment(null);
      setIsDialogOpen(false);
    }
  };

  const handleDeleteDepartment = async (id: string) => {
    if (confirm('Are you sure you want to delete this department?')) {
      await removeDepartment(id);
    }
  };

  const openEditDialog = (department: Department) => {
    setEditingDepartment(department);
    setIsDialogOpen(true);
  };

  const openCreateDialog = () => {
    setEditingDepartment(null);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingDepartment(null);
  };

  const handleRefresh = () => {
    refreshDepartments();
    refreshHodUsers();
  };

  if (loading || coursesLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        <p className="ml-4">Loading departments...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold">Department Management</h1>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button 
            variant="outline" 
            onClick={handleRefresh}
            className="flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button 
            onClick={openCreateDialog}
            className="flex items-center"
          >
            <PlusCircle className="w-4 h-4 mr-2" />
            Add Department
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Departments ({departments.length})</CardTitle>
          <CardDescription>
            Manage all departments in the institution
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DepartmentList 
            departments={departments}
            hodUsers={hodUsers}
            onEdit={openEditDialog}
            onDelete={handleDeleteDepartment}
          />
        </CardContent>
      </Card>

      <DepartmentFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        department={editingDepartment || undefined}
        courses={courses}
        hodUsers={hodUsers}
        hodLoading={hodLoading}
        hodError={hodError}
        onSubmit={editingDepartment 
          ? (data) => handleEditDepartment(editingDepartment.id!, data)
          : handleCreateDepartment
        }
        onCancel={closeDialog}
      />
    </div>
  );
}