// app/admin/settings/subjects/page.tsx
'use client';

import { useState } from 'react';
import { Subject, SubjectFormData } from '@/lib/firestore/subjects';
import { useSubjects } from '@/hooks/useSubjects';
import { useDepartments } from '@/hooks/useDepartment'
import SubjectList from '@/components/admin/SubjectList';
import SubjectFormDialog from '@/components/admin/SubjectForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, RefreshCw } from 'lucide-react';

export default function SubjectManagementPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  
  const { subjects, loading, error, createSubject, editSubject, removeSubject, refreshSubjects } = useSubjects();
  const { departments, loading: departmentsLoading } = useDepartments();

  const handleCreateSubject = async (data: SubjectFormData) => {
    const success = await createSubject(data);
    if (success) {
      setIsDialogOpen(false);
    }
  };

  const handleEditSubject = async (id: string, data: Partial<SubjectFormData>) => {
    const success = await editSubject(id, data);
    if (success) {
      setEditingSubject(null);
      setIsDialogOpen(false);
    }
  };

  const handleDeleteSubject = async (id: string) => {
    if (confirm('Are you sure you want to delete this subject?')) {
      await removeSubject(id);
    }
  };

  const openEditDialog = (subject: Subject) => {
    setEditingSubject(subject);
    setIsDialogOpen(true);
  };

  const openCreateDialog = () => {
    setEditingSubject(null);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingSubject(null);
  };

  const handleRefresh = () => {
    refreshSubjects();
  };

  if (loading || departmentsLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        <p className="ml-4">Loading subjects...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Subject Management</h1>
        <div className="flex space-x-2">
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
            Add Subject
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
          <CardTitle>Subjects ({subjects.length})</CardTitle>
          <CardDescription>
            Manage all subjects in the institution
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SubjectList 
            subjects={subjects}
            departments={departments}
            onEdit={openEditDialog}
            onDelete={handleDeleteSubject}
          />
        </CardContent>
      </Card>

      <SubjectFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        subject={editingSubject || undefined}
        departments={departments}
        onSubmit={editingSubject 
          ? (data) => handleEditSubject(editingSubject.id!, data)
          : handleCreateSubject
        }
        onCancel={closeDialog}
      />
    </div>
  );
}