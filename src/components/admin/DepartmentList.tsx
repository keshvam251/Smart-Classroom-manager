// components/admin/DepartmentList.tsx
'use client';

import { Department } from '@/lib/firestore/department';
import { User } from '@/types/user';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pencil, Trash2, Building } from 'lucide-react';

interface DepartmentListProps {
  departments: Department[];
  hodUsers: User[];
  onEdit: (department: Department) => void;
  onDelete: (id: string) => void;
}

export default function DepartmentList({ departments, hodUsers, onEdit, onDelete }: DepartmentListProps) {
  // Helper function to get HOD name from UID
  const getHodName = (hodId: string) => {
    const hodUser = hodUsers.find(user => user.uid === hodId);
    return hodUser ? hodUser.displayName || hodUser.email : 'Unknown';
  };

  if (departments.length === 0) {
    return (
      <div className="text-center py-8">
        <Building className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-semibold text-gray-900">No departments</h3>
        <p className="mt-1 text-sm text-gray-500">
          Get started by creating a new department.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Course ID</TableHead>
            <TableHead>HOD</TableHead>
            <TableHead>Faculty Count</TableHead>
            <TableHead>Contact Email</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {departments.map((department) => (
            <TableRow key={department.id}>
              <TableCell className="font-medium">{department.department_id}</TableCell>
              <TableCell className="font-medium">{department.dept_name}</TableCell>
              <TableCell>{department.course_id}</TableCell>
              <TableCell>{getHodName(department.hod_id)}</TableCell>
              <TableCell>{department.faculty_count}</TableCell>
              <TableCell>{department.contact_email}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(department)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDelete(department.id!)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}