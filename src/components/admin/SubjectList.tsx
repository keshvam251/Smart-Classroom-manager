// components/admin/SubjectList.tsx
'use client';

import { Subject } from '@/lib/firestore/subjects';
import { Department } from '@/lib/firestore/department';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pencil, Trash2, Book, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface SubjectListProps {
  subjects: Subject[];
  departments: Department[];
  onEdit: (subject: Subject) => void;
  onDelete: (id: string) => void;
}

export default function SubjectList({ subjects, departments, onEdit, onDelete }: SubjectListProps) {
  const getDepartmentNames = (departmentIds: number[]): string => {
    return departmentIds
      .map(id => {
        const dept = departments.find(d => d.department_id === id);
        return dept ? dept.dept_name : `Unknown (${id})`;
      })
      .join(', ');
  };

  const getLevelBadgeVariant = (level: "UG" | "PG") => {
    return level === 'UG' ? 'default' : 'secondary';
  };

  if (subjects.length === 0) {
    return (
      <div className="text-center py-8">
        <Book className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-semibold text-gray-900">No subjects</h3>
        <p className="mt-1 text-sm text-gray-500">
          Get started by creating a new subject.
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
            <TableHead>Code</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Level</TableHead>
            <TableHead>Year/Sem</TableHead>
            <TableHead>Credits</TableHead>
            <TableHead>Departments</TableHead>
            <TableHead>Syllabus</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {subjects.map((subject) => (
            <TableRow key={subject.id}>
              <TableCell className="font-medium">{subject.subject_id}</TableCell>
              <TableCell className="font-mono">{subject.subject_code}</TableCell>
              <TableCell className="max-w-xs truncate">{subject.subject_name}</TableCell>
              <TableCell>
                <Badge variant={getLevelBadgeVariant(subject.course_level)}>
                  {subject.course_level}
                </Badge>
              </TableCell>
              <TableCell>Y{subject.year}-S{subject.semester}</TableCell>
              <TableCell>{subject.credits}</TableCell>
              <TableCell className="max-w-xs truncate">
                {getDepartmentNames(subject.department_ids)}
              </TableCell>
              <TableCell>
                {subject.syllabus_link ? (
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="h-8 px-2"
                  >
                    <a 
                      href={subject.syllabus_link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-1"
                    >
                      <ExternalLink className="h-3 w-3" />
                      View
                    </a>
                  </Button>
                ) : (
                  <span className="text-muted-foreground text-sm">No link</span>
                )}
              </TableCell>
              <TableCell>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(subject)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDelete(subject.id!)}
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