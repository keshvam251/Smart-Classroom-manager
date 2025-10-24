'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Calendar, Plus, Edit, Save, AlertTriangle, CheckCircle, Filter, Download, RefreshCw, X, Clock, User, BookOpen, Building2, Layers, School, Users, Upload, Eye, Trash2, BarChart3, Zap, FileSpreadsheet } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { getUsersByRole } from '@/lib/firestore/user'
import { getBuildings, getLevelsByBuilding, getClassroomsByLevel, Building, Level, Classroom } from '@/lib/firestore/infrastructure'
import { 
  addTimetableEntry, 
  getTimetableEntries, 
  updateTimetableEntry, 
  deleteTimetableEntry,
  TimetableEntry,
  uploadTimetableFromCSV,
  validateTimetableEntry,
  generateTimetable
} from '@/lib/firestore/timetable'
import { 
  getFacultyAvailability,
  checkFacultyAvailability,
  updateFacultyScheduledSlots
} from '@/lib/firestore/availability'
import { useCourses } from '@/hooks/useCourses'
import { useDepartments } from '@/hooks/useDepartment'
import { useSubjects } from '@/hooks/useSubjects'
import { User as UserType } from '@/types/user'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'

interface TimetableModuleProps {
  userRole: string | null
  onNavigate: (page: string) => void
}

interface ClassFormProps {
  day: string
  time: string
  entry?: TimetableEntry
  subjects: any[]
  facultyMembers: UserType[]
  buildings: Building[]
  onSave: (data: any) => void
  onCancel: () => void
  onLevelsChange: (buildingId: string) => void
  onClassroomsChange: (levelId: string) => void
}

interface ViewClassFormProps {
  day: string
  time: string
  entry?: TimetableEntry
  subjects: any[]
  facultyMembers: UserType[]
  classrooms: Classroom[]
  onClose: () => void
}

interface GenerateTimetableFormProps {
  courses: any[]
  departments: any[]
  subjects: any[]
  facultyMembers: UserType[]
  buildings: Building[]
  onGenerate: (data: any) => void
  onCancel: () => void
}

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const timeSlots = [
  '09:00-10:00',
  '10:00-11:00', 
  '11:00-12:00',
  '12:00-13:00',
  '13:00-14:00',
  '14:00-15:00',
  '15:00-16:00',
  '16:00-17:00'
]

// Class type options
const classTypes = [
  { value: 'theory', label: 'Theory', color: 'bg-blue-50 border-blue-200', badgeColor: 'bg-blue-100 text-blue-800' },
  { value: 'lab', label: 'Lab', color: 'bg-green-50 border-green-200', badgeColor: 'bg-green-100 text-green-800' },
  { value: 'tutorial', label: 'Tutorial', color: 'bg-purple-50 border-purple-200', badgeColor: 'bg-purple-100 text-purple-800' },
  { value: 'project', label: 'Project', color: 'bg-orange-50 border-orange-200', badgeColor: 'bg-orange-100 text-orange-800' }
]

export function TimetableModule({ userRole, onNavigate }: TimetableModuleProps) {
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null)
  const [selectedDepartment, setSelectedDepartment] = useState<number | null>(null)
  const [selectedSemester, setSelectedSemester] = useState<string>('')
  const [selectedSection, setSelectedSection] = useState<string>('')
  const [editingSlot, setEditingSlot] = useState<{ day: string; time: string; entry?: TimetableEntry } | null>(null)
  const [viewingSlot, setViewingSlot] = useState<{ day: string; time: string; entry?: TimetableEntry } | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isCSVDialogOpen, setIsCSVDialogOpen] = useState(false)
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false)
  const [buildings, setBuildings] = useState<Building[]>([])
  const [levels, setLevels] = useState<Level[]>([])
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [facultyMembers, setFacultyMembers] = useState<UserType[]>([])
  const [timetableEntries, setTimetableEntries] = useState<TimetableEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [facultyLoading, setFacultyLoading] = useState(false)
  const [csvData, setCsvData] = useState<string>('')
  const [csvError, setCsvError] = useState<string>('')
  const [conflicts, setConflicts] = useState<string[]>([])
  const [stats, setStats] = useState({
    totalClasses: 0,
    theoryClasses: 0,
    labClasses: 0,
    tutorialClasses: 0,
    projectClasses: 0,
    freePeriods: 0,
    facultyWorkload: {} as Record<string, number>,
    roomUtilization: {} as Record<string, number>,
    utilizationRate: 0
  })

  const { user } = useAuth()
  const { courses, loading: coursesLoading } = useCourses()
  const { departments, loading: deptsLoading } = useDepartments()
  const { subjects, loading: subjectsLoading } = useSubjects()

  // Set default values for student role
  useEffect(() => {
    if (userRole === 'student' && user && courses.length > 0 && departments.length > 0) {
      const studentCourse = courses.find(c => c.course_name === user.course)?.course_id
      const studentDepartment = departments.find(d => d.dept_name === user.department)?.department_id
      
      setSelectedCourse(studentCourse || courses[0].course_id)
      setSelectedDepartment(studentDepartment || departments[0].department_id)
      setSelectedSemester(user.currentSemester?.toString() || '1')
      setSelectedSection(user.section || 'A')
    } else if (userRole === 'faculty' && user && departments.length > 0) {
      // For faculty, show their department by default
      const facultyDepartment = departments.find(d => d.dept_name === user.department)
      if (facultyDepartment) {
        setSelectedDepartment(facultyDepartment.department_id)
        setSelectedCourse(facultyDepartment.course_id)
      }
    }
  }, [userRole, user, courses, departments])

  // Load initial data
  useEffect(() => {
    loadBuildings()
    loadFacultyMembers()
  }, [])

  // Load timetable entries when filters change
  useEffect(() => {
    if ((selectedCourse && selectedDepartment && selectedSemester) || userRole === 'student') {
      loadTimetableEntries()
    }
  }, [selectedCourse, selectedDepartment, selectedSemester, selectedSection])

  const loadBuildings = async () => {
    try {
      const buildingsData = await getBuildings()
      setBuildings(buildingsData)
    } catch (error) {
      console.error('Error loading buildings:', error)
      toast.error('Failed to load buildings')
    }
  }

  const loadLevels = async (buildingId: string) => {
    try {
      const levelsData = await getLevelsByBuilding(buildingId)
      setLevels(levelsData)
    } catch (error) {
      console.error('Error loading levels:', error)
      toast.error('Failed to load levels')
    }
  }

  const loadClassrooms = async (levelId: string) => {
    try {
      const classroomsData = await getClassroomsByLevel(levelId)
      setClassrooms(classroomsData)
    } catch (error) {
      console.error('Error loading classrooms:', error)
      toast.error('Failed to load classrooms')
    }
  }

  const loadFacultyMembers = async () => {
    try {
      setFacultyLoading(true)
      const faculty = await getUsersByRole('faculty')
      const hods = await getUsersByRole('hod')
      
      const allFaculty = [...faculty, ...hods].reduce((acc: UserType[], current) => {
        if (!acc.find(item => item.uid === current.uid)) {
          acc.push(current)
        }
        return acc
      }, [])
      
      setFacultyMembers(allFaculty)
    } catch (error) {
      console.error('Error loading faculty members:', error)
      toast.error('Failed to load faculty members')
    } finally {
      setFacultyLoading(false)
    }
  }

  const loadTimetableEntries = async () => {
    if (!selectedCourse || !selectedDepartment || !selectedSemester) return
    
    try {
      setLoading(true)
      const entries = await getTimetableEntries(
        selectedCourse,
        selectedDepartment,
        parseInt(selectedSemester)
      )
      setTimetableEntries(entries)
      calculateStatistics(entries)
      await validateTimetableConflicts(entries)
    } catch (error) {
      console.error('Error loading timetable entries:', error)
      toast.error('Failed to load timetable entries')
    } finally {
      setLoading(false)
    }
  }

  const calculateStatistics = (entries: TimetableEntry[]) => {
    const facultyWorkload: Record<string, number> = {}
    const roomUtilization: Record<string, number> = {}
    let theoryClasses = 0
    let labClasses = 0
    let tutorialClasses = 0
    let projectClasses = 0

    entries.forEach(entry => {
      if (entry.isBreak) return

      // Count faculty workload
      if (entry.teacherId) {
        facultyWorkload[entry.teacherId] = (facultyWorkload[entry.teacherId] || 0) + 1
      }

      // Count room utilization
      if (entry.classroomId) {
        roomUtilization[entry.classroomId] = (roomUtilization[entry.classroomId] || 0) + 1
      }

      // Count class types
      const classType = entry.classType || 'theory'
      switch (classType) {
        case 'theory':
          theoryClasses++
          break
        case 'lab':
          labClasses++
          break
        case 'tutorial':
          tutorialClasses++
          break
        case 'project':
          projectClasses++
          break
      }
    })

    const totalClasses = entries.filter(e => !e.isBreak).length
    const totalSlots = days.length * timeSlots.length
    const utilizationRate = totalSlots > 0 ? Math.round((totalClasses / totalSlots) * 100) : 0

    setStats({
      totalClasses,
      theoryClasses,
      labClasses,
      tutorialClasses,
      projectClasses,
      freePeriods: totalSlots - totalClasses,
      facultyWorkload,
      roomUtilization,
      utilizationRate
    })
  }

  const validateTimetableConflicts = async (entries: TimetableEntry[]) => {
    const newConflicts: string[] = []
    
    for (const entry of entries) {
      if (entry.isBreak || !entry.teacherId) continue
      
      try {
        // Check faculty availability
        const isAvailable = await checkFacultyAvailability(
          entry.teacherId,
          entry.day,
          `${entry.startTime}-${entry.endTime}`
        )
        
        if (!isAvailable) {
          const faculty = facultyMembers.find(f => f.uid === entry.teacherId)
          const dayName = days[entry.day]
          newConflicts.push(
            `${dayName} ${entry.startTime}-${entry.endTime}: ${faculty?.displayName || 'Faculty'} is not available`
          )
        }
      } catch (error) {
        console.error('Error checking faculty availability:', error)
      }
      
      // Check classroom conflicts
      const classroomConflicts = entries.filter(e => 
        e.id !== entry.id &&
        e.classroomId === entry.classroomId &&
        e.day === entry.day &&
        e.startTime === entry.startTime
      )
      
      if (classroomConflicts.length > 0) {
        const classroom = classrooms.find(c => c.id === entry.classroomId)
        newConflicts.push(
          `${days[entry.day]} ${entry.startTime}: Classroom ${classroom?.displayName || entry.classroomId} double booked`
        )
      }
      
      // Check faculty time conflicts
      const facultyConflicts = entries.filter(e =>
        e.id !== entry.id &&
        e.teacherId === entry.teacherId &&
        e.day === entry.day &&
        e.startTime === entry.startTime
      )
      
      if (facultyConflicts.length > 0) {
        const faculty = facultyMembers.find(f => f.uid === entry.teacherId)
        newConflicts.push(
          `${days[entry.day]} ${entry.startTime}: ${faculty?.displayName || 'Faculty'} has multiple classes`
        )
      }
    }
    
    setConflicts(newConflicts)
  }

  const handleAddOrEditSlot = (day: string, time: string) => {
    const dayIndex = days.indexOf(day)
    const period = timeSlots.indexOf(time) + 1
    
    const existingEntry = timetableEntries.find(
      entry => entry.day === dayIndex && entry.period === period
    )
    
    setEditingSlot({ day, time, entry: existingEntry })
    setIsDialogOpen(true)
  }

  const handleViewSlot = (day: string, time: string) => {
    const dayIndex = days.indexOf(day)
    const period = timeSlots.indexOf(time) + 1
    
    const existingEntry = timetableEntries.find(
      entry => entry.day === dayIndex && entry.period === period
    )
    
    setViewingSlot({ day, time, entry: existingEntry })
    setIsViewDialogOpen(true)
  }

  const handleSaveSlot = async (formData: any) => {
    try {
      const dayIndex = days.indexOf(formData.day)
      const period = timeSlots.indexOf(formData.time) + 1
      const [startTime, endTime] = formData.time.split('-')
      
      // Validate faculty availability for new entries
      if (!formData.isBreak && formData.teacherId) {
        const isAvailable = await checkFacultyAvailability(
          formData.teacherId,
          dayIndex,
          formData.time
        )
        
        if (!isAvailable) {
          const faculty = facultyMembers.find(f => f.uid === formData.teacherId)
          toast.error(`${faculty?.displayName || 'Faculty'} is already busy at this time slot`)
          return
        }
      }

      const entryData = {
        courseId: selectedCourse!,
        departmentId: selectedDepartment!,
        semester: parseInt(selectedSemester),
        subjectId: formData.isBreak ? null : parseInt(formData.subjectId),
        teacherId: formData.isBreak ? null : formData.teacherId,
        day: dayIndex,
        period,
        startTime,
        endTime,
        classroomId: formData.isBreak ? null : formData.classroomId,
        classType: formData.isBreak ? null : formData.classType,
        isRecurring: formData.isRecurring || false,
        isBreak: formData.isBreak || false,
        breakTitle: formData.isBreak ? formData.breakTitle : null,
        startDate: formData.startDate || new Date().toISOString(),
        endDate: formData.endDate || new Date().toISOString(),
        updatedAt: new Date(),
      }

      if (editingSlot?.entry) {
        await updateTimetableEntry(editingSlot.entry.id, entryData)
        toast.success('Class updated successfully')
      } else {
        await addTimetableEntry({
          ...entryData,
          createdAt: new Date(),
        })
        toast.success(formData.isBreak ? 'Break scheduled successfully' : 'Class scheduled successfully')
      }
      
      setIsDialogOpen(false)
      setEditingSlot(null)
      await loadTimetableEntries()
      
      // Update faculty scheduled slots
      if (!formData.isBreak && formData.teacherId) {
        await updateFacultyScheduledSlots(formData.teacherId, timetableEntries)
      }
    } catch (error: any) {
      console.error('Error saving timetable entry:', error)
      toast.error(error.message || 'Failed to save timetable entry')
    }
  }

  const handleDeleteSlot = async (entryId: string) => {
    try {
      await deleteTimetableEntry(entryId)
      toast.success('Entry deleted successfully')
      await loadTimetableEntries()
    } catch (error) {
      console.error('Error deleting timetable entry:', error)
      toast.error('Failed to delete entry')
    }
  }

  const handleCSVUpload = async () => {
    if (!csvData.trim()) {
      setCsvError('Please paste CSV data')
      return
    }
    
    if (!selectedCourse || !selectedDepartment || !selectedSemester) {
      setCsvError('Please select course, department, and semester first')
      return
    }
    
    try {
      setLoading(true)
      await uploadTimetableFromCSV(
        csvData,
        selectedCourse,
        selectedDepartment,
        parseInt(selectedSemester),
        selectedSection
      )
      toast.success('Timetable uploaded successfully from CSV')
      setIsCSVDialogOpen(false)
      setCsvData('')
      setCsvError('')
      await loadTimetableEntries()
    } catch (error: any) {
      console.error('Error uploading CSV:', error)
      setCsvError(error.message || 'Failed to process CSV data')
      toast.error('Failed to upload timetable from CSV')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateTimetable = async (generationData: any) => {
    try {
      setLoading(true)
      const result = await generateTimetable(generationData)
      
      if (result.success) {
        toast.success(`Timetable generated successfully! ${result.generatedEntries} entries created.`)
        setIsGenerateDialogOpen(false)
        await loadTimetableEntries()
      } else {
        toast.error(`Timetable generation completed with ${result.conflicts.length} conflicts`)
      }
    } catch (error: any) {
      console.error('Error generating timetable:', error)
      toast.error(error.message || 'Failed to generate timetable')
    } finally {
      setLoading(false)
    }
  }

  const downloadCSVTemplate = () => {
    const headers = 'day,period,startTime,endTime,subjectId,teacherId,classroomId,classType,isRecurring,isBreak,breakTitle\n'
    const example = '1,1,09:00,10:00,101,teacher123,class456,theory,true,false,\n2,2,10:00,11:00,,,false,true,Lunch Break'
    
    const blob = new Blob([headers + example], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'timetable_template.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const exportToExcel = () => {
    try {
      // Create Excel data
      const excelData = [
        ['Day', 'Time', 'Subject', 'Faculty', 'Classroom', 'Type', 'Status']
      ]
      
      days.forEach(day => {
        timeSlots.forEach(time => {
          const dayIndex = days.indexOf(day)
          const period = timeSlots.indexOf(time) + 1
          const entry = timetableEntries.find(e => e.day === dayIndex && e.period === period)
          
          if (entry) {
            const subject = entry.isBreak ? entry.breakTitle : subjects.find(s => s.subject_id === entry.subjectId)?.subject_name
            const faculty = entry.isBreak ? '' : facultyMembers.find(f => f.uid === entry.teacherId)?.displayName
            const classroom = entry.isBreak ? '' : classrooms.find(c => c.id === entry.classroomId)?.displayName
            const type = entry.isBreak ? 'Break' : (entry.classType || 'Theory')
            const status = entry.isBreak ? 'Scheduled' : 'Active'
            
            excelData.push([
              day,
              time,
              subject || '',
              faculty || '',
              classroom || '',
              type,
              status
            ])
          } else {
            excelData.push([day, time, '', '', '', '', 'Free'])
          }
        })
      })
      
      // Convert to CSV
      const csvContent = excelData.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.setAttribute('href', url)
      link.setAttribute('download', `timetable_${selectedCourse}_${selectedDepartment}_sem${selectedSemester}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      toast.success('Timetable exported to Excel successfully')
    } catch (error) {
      console.error('Error exporting to Excel:', error)
      toast.error('Failed to export timetable')
    }
  }

  const runAdvancedValidation = async () => {
    try {
      setLoading(true)
      const newConflicts: string[] = []
      
      // Advanced validation checks
      for (const entry of timetableEntries) {
        if (entry.isBreak) continue
        
        // Validate with Firestore function
        const validation = await validateTimetableEntry(entry, entry.id)
        if (!validation.valid) {
          newConflicts.push(...validation.conflicts.map(conflict => 
            `${days[entry.day]} ${entry.startTime}: ${conflict}`
          ))
        }
      }
      
      setConflicts(newConflicts)
      
      if (newConflicts.length === 0) {
        toast.success('Timetable validation completed - No conflicts found!')
      } else {
        toast.warning(`Timetable validation completed with ${newConflicts.length} conflicts`)
      }
    } catch (error) {
      console.error('Error during validation:', error)
      toast.error('Validation failed')
    } finally {
      setLoading(false)
    }
  }

  const getCellColor = (entry?: TimetableEntry) => {
    if (!entry) return 'bg-white border-gray-300'
    if (entry.isBreak) return 'bg-gray-100 border-gray-200'
    
    const classType = entry.classType || 'theory'
    const typeConfig = classTypes.find(t => t.value === classType)
    return typeConfig?.color || 'bg-blue-50 border-blue-200'
  }

  const getTypeBadge = (entry?: TimetableEntry) => {
    if (!entry) return null
    if (entry.isBreak) return { label: 'Break', color: 'bg-gray-100 text-gray-800' }
    
    const classType = entry.classType || 'theory'
    const typeConfig = classTypes.find(t => t.value === classType)
    return { label: typeConfig?.label || 'Theory', color: typeConfig?.badgeColor || 'bg-blue-100 text-blue-800' }
  }

  // Filter departments based on selected course
  const filteredDepartments = selectedCourse
    ? departments.filter(dept => dept.course_id === selectedCourse)
    : []

  // Filter subjects based on selected department and semester
  const filteredSubjects = selectedDepartment && selectedSemester
    ? subjects.filter(subj => 
        subj.department_ids.includes(selectedDepartment) && 
        subj.semester === parseInt(selectedSemester)
      )
    : []

  // Check if user can edit
  const canEdit = userRole === 'admin' || userRole === 'hod'
  const canView = true // All roles can view

  return (
    <div className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
            <Calendar className="h-8 w-8 text-blue-600" />
            Timetable Management
          </h1>
          <p className="text-gray-600">Create, edit, and manage class schedules with automatic conflict detection.</p>
        </div>
        <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-2">
          {canEdit && (
            <>
              <Button onClick={() => setIsGenerateDialogOpen(true)} variant="default" className="gap-2 bg-green-600 hover:bg-green-700">
                <Zap className="h-4 w-4" />
                Generate Timetable
              </Button>
              <Button onClick={() => setIsCSVDialogOpen(true)} variant="outline" className="gap-2">
                <Upload className="h-4 w-4" />
                Import CSV
              </Button>
              <Button onClick={runAdvancedValidation} variant="outline" className="gap-2" disabled={loading}>
                <CheckCircle className="h-4 w-4" />
                Validate
              </Button>
            </>
          )}
          <div className="flex gap-1">
            <Button onClick={exportToExcel} variant="outline" size="sm" className="gap-1">
              <FileSpreadsheet className="h-4 w-4" />
              Excel
            </Button>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      {userRole !== 'student' && (
        <Card className="border-0 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
            <CardTitle className="flex items-center text-blue-800">
              <Filter className="h-5 w-5 mr-2" />
              Timetable Filters
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="course" className="text-sm font-medium flex items-center gap-1">
                  <School className="h-4 w-4" />
                  Course
                </Label>
                <Select 
                  value={selectedCourse?.toString() || ''} 
                  onValueChange={(value) => setSelectedCourse(value ? parseInt(value) : null)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select Course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.course_id} value={course.course_id.toString()}>
                        {course.course_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="department" className="text-sm font-medium flex items-center gap-1">
                  <Building2 className="h-4 w-4" />
                  Department
                </Label>
                <Select 
                  value={selectedDepartment?.toString() || ''} 
                  onValueChange={(value) => setSelectedDepartment(value ? parseInt(value) : null)}
                  disabled={!selectedCourse}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredDepartments.map((dept) => (
                      <SelectItem key={dept.department_id} value={dept.department_id.toString()}>
                        {dept.dept_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="semester" className="text-sm font-medium flex items-center gap-1">
                  <Layers className="h-4 w-4" />
                  Semester
                </Label>
                <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select Semester" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                      <SelectItem key={sem} value={sem.toString()}>
                        {sem} Semester
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="section" className="text-sm font-medium flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  Section
                </Label>
                <Select value={selectedSection} onValueChange={setSelectedSection}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select Section" />
                  </SelectTrigger>
                  <SelectContent>
                    {['A', 'B', 'C'].map(section => (
                      <SelectItem key={section} value={section}>
                        Section {section}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {canEdit && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={runAdvancedValidation} variant="outline" size="sm" className="gap-1" disabled={loading}>
                  <CheckCircle className="h-4 w-4" />
                  Advanced Validation
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Conflict Alerts */}
      {conflicts.length > 0 && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="font-medium mb-2">Timetable Conflicts Detected ({conflicts.length}):</div>
            <ul className="list-disc list-inside space-y-1 text-sm max-h-32 overflow-y-auto">
              {conflicts.map((conflict, index) => (
                <li key={index} className="text-red-600">{conflict}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Classes</p>
                <p className="text-2xl font-bold">{stats.totalClasses}</p>
              </div>
              <BookOpen className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Utilization Rate</p>
                <p className="text-2xl font-bold">{stats.utilizationRate}%</p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-500" />
            </div>
            <Progress value={stats.utilizationRate} className="mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Free Periods</p>
                <p className="text-2xl font-bold">{stats.freePeriods}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Conflicts</p>
                <p className="text-2xl font-bold">{conflicts.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Class Type Breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Theory</p>
                <p className="text-2xl font-bold text-blue-600">{stats.theoryClasses}</p>
              </div>
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Lab</p>
                <p className="text-2xl font-bold text-green-600">{stats.labClasses}</p>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tutorial</p>
                <p className="text-2xl font-bold text-purple-600">{stats.tutorialClasses}</p>
              </div>
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Project</p>
                <p className="text-2xl font-bold text-orange-600">{stats.projectClasses}</p>
              </div>
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Timetable Grid */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
          <CardTitle className="flex items-center justify-between text-blue-800">
            <div className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Timetable - {selectedCourse ? courses.find(c => c.course_id === selectedCourse)?.course_name : 'All Courses'} 
              {selectedSemester && ` - Semester ${selectedSemester}`}
              {selectedSection && ` - Section ${selectedSection}`}
            </div>
            <Badge variant={conflicts.length === 0 ? "default" : "destructive"}>
              {conflicts.length === 0 ? 'No Conflicts' : `${conflicts.length} Conflicts`}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[800px]">
                {/* Header Row */}
                <div className="grid grid-cols-9 gap-2 mb-2">
                  <div className="p-3 font-medium text-center bg-gray-100 rounded-lg">Time/Day</div>
                  {days.map(day => (
                    <div key={day} className="p-3 font-medium text-center bg-gray-100 rounded-lg">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Time Slots */}
                {timeSlots.map(timeSlot => (
                  <div key={timeSlot} className="grid grid-cols-9 gap-2 mb-2">
                    <div className="p-3 text-sm text-center bg-gray-50 rounded-lg font-medium flex flex-col justify-center">
                      <span>{timeSlot}</span>
                    </div>
                    {days.map(day => {
                      const dayIndex = days.indexOf(day)
                      const period = timeSlots.indexOf(timeSlot) + 1
                      const entry = timetableEntries.find(
                        e => e.day === dayIndex && e.period === period
                      )
                      
                      const subject = entry && !entry.isBreak ? subjects.find(s => s.subject_id === entry.subjectId) : null
                      const faculty = entry && !entry.isBreak ? facultyMembers.find(f => f.uid === entry.teacherId) : null
                      const classroom = entry && !entry.isBreak ? classrooms.find(c => c.id === entry.classroomId) : null
                      const typeBadge = getTypeBadge(entry)
                      
                      const isEmpty = !entry
                      
                      return (
                        <div
                          key={`${day}-${timeSlot}`}
                          className={`p-2 rounded-lg border-2 min-h-[80px] relative ${getCellColor(entry)} ${
                            (canEdit || canView) ? 'cursor-pointer hover:shadow-md transition-all' : ''
                          }`}
                          onClick={() => {
                            if (canEdit) {
                              handleAddOrEditSlot(day, timeSlot)
                            } else if (canView && !isEmpty) {
                              handleViewSlot(day, timeSlot)
                            }
                          }}
                        >
                          {!isEmpty && entry && (
                            <div className="space-y-1">
                              {entry.isBreak ? (
                                <>
                                  <div className="text-xs font-medium text-gray-900 flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {entry.breakTitle || 'Break'}
                                  </div>
                                  {typeBadge && (
                                    <Badge variant="secondary" className={`text-xs ${typeBadge.color}`}>
                                      {typeBadge.label}
                                    </Badge>
                                  )}
                                </>
                              ) : (
                                <>
                                  <div className="text-xs font-medium text-gray-900 flex items-center gap-1">
                                    <BookOpen className="h-3 w-3" />
                                    {subject?.subject_name || 'Unknown Subject'}
                                  </div>
                                  <div className="text-xs text-gray-600 flex items-center gap-1 truncate">
                                    <User className="h-3 w-3 flex-shrink-0" />
                                    <span className="truncate">{faculty?.displayName || faculty?.email || 'Unknown Faculty'}</span>
                                  </div>
                                  {classroom && (
                                    <div className="text-xs text-gray-600 flex items-center gap-1">
                                      <Building2 className="h-3 w-3" />
                                      {classroom.displayName}
                                    </div>
                                  )}
                                  {typeBadge && (
                                    <Badge variant="secondary" className={`text-xs ${typeBadge.color}`}>
                                      {typeBadge.label}
                                    </Badge>
                                  )}
                                </>
                              )}
                              {canEdit && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0 absolute top-1 right-1 text-red-500 hover:text-red-700"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleDeleteSlot(entry.id)
                                  }}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          )}
                          {isEmpty && canEdit && (
                            <div className="flex items-center justify-center h-full">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-xs gap-1 text-blue-600"
                                onClick={() => handleAddOrEditSlot(day, timeSlot)}
                              >
                                <Plus className="h-3 w-3" />
                                Add Class
                              </Button>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="mt-6 flex flex-wrap gap-4 justify-center">
            {classTypes.map(type => (
              <div key={type.value} className="flex items-center space-x-2">
                <div className={`w-4 h-4 ${type.color.split(' ')[0]} border-2 ${type.color.split(' ')[1]} rounded`}></div>
                <span className="text-xs text-gray-600">{type.label}</span>
              </div>
            ))}
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-gray-100 rounded"></div>
              <span className="text-xs text-gray-600">Break</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-white border-2 border-gray-300 rounded"></div>
              <span className="text-xs text-gray-600">Empty Slot</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Class Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {editingSlot?.entry ? <Edit className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
              {editingSlot?.entry ? 'Edit Timetable Entry' : 'Add New Timetable Entry'}
            </DialogTitle>
            <DialogDescription>
              {editingSlot?.entry ? 'Update the timetable entry details' : 'Add a new entry to the timetable'}
            </DialogDescription>
          </DialogHeader>
          <ClassForm
            day={editingSlot?.day || ''}
            time={editingSlot?.time || ''}
            entry={editingSlot?.entry}
            subjects={filteredSubjects}
            facultyMembers={facultyMembers}
            buildings={buildings}
            onSave={handleSaveSlot}
            onCancel={() => setIsDialogOpen(false)}
            onLevelsChange={loadLevels}
            onClassroomsChange={loadClassrooms}
          />
        </DialogContent>
      </Dialog>

      {/* View Class Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Class Details
            </DialogTitle>
          </DialogHeader>
          <ViewClassForm
            day={viewingSlot?.day || ''}
            time={viewingSlot?.time || ''}
            entry={viewingSlot?.entry}
            subjects={subjects}
            facultyMembers={facultyMembers}
            classrooms={classrooms}
            onClose={() => setIsViewDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Generate Timetable Dialog */}
      <Dialog open={isGenerateDialogOpen} onOpenChange={setIsGenerateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Generate Timetable
            </DialogTitle>
            <DialogDescription>
              Automatically generate a conflict-free timetable using advanced algorithms
            </DialogDescription>
          </DialogHeader>
          <GenerateTimetableForm
            courses={courses}
            departments={departments}
            subjects={subjects}
            facultyMembers={facultyMembers}
            buildings={buildings}
            onGenerate={handleGenerateTimetable}
            onCancel={() => setIsGenerateDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* CSV Upload Dialog */}
      <Dialog open={isCSVDialogOpen} onOpenChange={setIsCSVDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Import Timetable from CSV
            </DialogTitle>
            <DialogDescription>
              Upload a CSV file to import timetable entries in bulk
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="csvData">CSV Data</Label>
              <Textarea
                id="csvData"
                value={csvData}
                onChange={(e) => setCsvData(e.target.value)}
                placeholder="Paste CSV data here (day,period,startTime,endTime,subjectId,teacherId,classroomId,classType,isRecurring,isBreak,breakTitle)"
                rows={8}
                className="font-mono text-sm"
              />
              {csvError && (
                <p className="text-sm text-red-600 mt-1">{csvError}</p>
              )}
            </div>
            <div>
              <Button type="button" variant="outline" size="sm" onClick={downloadCSVTemplate}>
                Download CSV Template
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsCSVDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleCSVUpload} disabled={loading}>
              {loading ? 'Uploading...' : 'Upload CSV'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Class Form Component
function ClassForm({ day, time, entry, subjects, facultyMembers, buildings, onSave, onCancel, onLevelsChange, onClassroomsChange }: ClassFormProps) {
  const [selectedBuilding, setSelectedBuilding] = useState('')
  const [selectedLevel, setSelectedLevel] = useState('')
  const [selectedClassroom, setSelectedClassroom] = useState('')
  const [levels, setLevels] = useState<Level[]>([])
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [isBreak, setIsBreak] = useState(entry?.isBreak || false)
  const [availableFaculty, setAvailableFaculty] = useState<UserType[]>([])
  const [checkingAvailability, setCheckingAvailability] = useState(false)
  const [formData, setFormData] = useState({
    subjectId: entry?.subjectId?.toString() || '',
    teacherId: entry?.teacherId || '',
    classroomId: entry?.classroomId || '',
    classType: entry?.classType || 'theory',
    startTime: entry?.startTime || time.split('-')[0],
    endTime: entry?.endTime || time.split('-')[1],
    isRecurring: entry?.isRecurring || false,
    isBreak: entry?.isBreak || false,
    breakTitle: entry?.breakTitle || '',
    startDate: entry?.startDate ? new Date(entry.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    endDate: entry?.endDate ? new Date(entry.endDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    day: day,
    time: time
  })

  useEffect(() => {
    if (entry?.classroomId) {
      // Load related data if editing
      // This would need additional functions to get building/level from classroom
    }
  }, [entry])

  useEffect(() => {
    checkAvailableFaculty()
  }, [formData.time, day, facultyMembers, isBreak])

  const checkAvailableFaculty = async () => {
    if (isBreak) {
      setAvailableFaculty([])
      return
    }
    
    setCheckingAvailability(true)
    const dayIndex = days.indexOf(day)
    const available: UserType[] = []
    const busy: UserType[] = []
    
    for (const faculty of facultyMembers) {
      try {
        const isAvailable = await checkFacultyAvailability(
          faculty.uid,
          dayIndex,
          formData.time
        )
        
        if (isAvailable) {
          available.push(faculty)
        } else {
          busy.push(faculty)
        }
      } catch (error) {
        console.error(`Error checking availability for ${faculty.displayName}:`, error)
        busy.push(faculty)
      }
    }
    
    setAvailableFaculty(available)
    
    // If current teacher is not available, show warning
    if (formData.teacherId && !available.find(f => f.uid === formData.teacherId)) {
      const busyFaculty = busy.find(f => f.uid === formData.teacherId)
      if (busyFaculty) {
        toast.warning(`${busyFaculty.displayName} is already busy at this time slot`)
      }
    }
    
    setCheckingAvailability(false)
  }

  const handleBuildingChange = async (buildingId: string) => {
    setSelectedBuilding(buildingId)
    setSelectedLevel('')
    setSelectedClassroom('')
    setClassrooms([])
    onLevelsChange(buildingId)
    
    try {
      const levelsData = await getLevelsByBuilding(buildingId)
      setLevels(levelsData)
    } catch (error) {
      console.error('Error loading levels:', error)
      toast.error('Failed to load levels')
    }
  }

  const handleLevelChange = async (levelId: string) => {
    setSelectedLevel(levelId)
    setSelectedClassroom('')
    onClassroomsChange(levelId)

    try {
      const classroomsData = await getClassroomsByLevel(levelId)
      setClassrooms(classroomsData)
    } catch (error) {
      console.error('Error loading classrooms:', error)
      toast.error('Failed to load classrooms')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate required fields for non-break entries
    if (!isBreak) {
      if (!formData.subjectId) {
        toast.error('Please select a subject')
        return
      }
      if (!formData.teacherId) {
        toast.error('Please select a faculty member')
        return
      }
      if (!selectedClassroom && !formData.classroomId) {
        toast.error('Please select a classroom')
        return
      }
    } else if (!formData.breakTitle.trim()) {
      toast.error('Please enter a break title')
      return
    }
    
    // Validate time
    if (formData.startTime >= formData.endTime) {
      toast.error('End time must be after start time')
      return
    }
    
    // Final faculty availability check
    if (!isBreak && formData.teacherId) {
      const dayIndex = days.indexOf(day)
      const isAvailable = await checkFacultyAvailability(
        formData.teacherId,
        dayIndex,
        formData.time
      )
      
      if (!isAvailable) {
        const faculty = facultyMembers.find(f => f.uid === formData.teacherId)
        toast.error(`${faculty?.displayName || 'Faculty'} is already busy at this time slot. Please choose another faculty member.`)
        return
      }
    }
    
    onSave({
      ...formData,
      classroomId: selectedClassroom || formData.classroomId
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="day">Day</Label>
          <Input id="day" value={day} disabled />
        </div>
        <div>
          <Label htmlFor="time">Time Slot</Label>
          <Input id="time" value={time} disabled />
        </div>
      </div>

      <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
        <Switch
          id="isBreak"
          checked={isBreak}
          onCheckedChange={(checked) => {
            setIsBreak(checked)
            setFormData({...formData, isBreak: checked})
          }}
        />
        <Label htmlFor="isBreak" className="cursor-pointer">
          <span className="font-medium">This is a break period</span>
        </Label>
      </div>

      {isBreak ? (
        <div>
          <Label htmlFor="breakTitle">Break Title *</Label>
          <Input
            id="breakTitle"
            value={formData.breakTitle}
            onChange={(e) => setFormData({...formData, breakTitle: e.target.value})}
            placeholder="e.g., Lunch Break, Short Break"
            required
          />
        </div>
      ) : (
        <>
          <div>
            <Label htmlFor="subject">Subject *</Label>
            <Select 
              value={formData.subjectId} 
              onValueChange={(value) => setFormData({...formData, subjectId: value})}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((subject) => (
                  <SelectItem key={subject.subject_id} value={subject.subject_id.toString()}>
                    {subject.subject_name} ({subject.subject_code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="classType">Class Type *</Label>
            <Select 
  value={formData.classType} 
  onValueChange={(value) => 
    setFormData({...formData, classType: value as "theory" | "lab" | "tutorial" | "project"})
  }
  required
>

              <SelectTrigger>
                <SelectValue placeholder="Select Class Type" />
              </SelectTrigger>
              <SelectContent>
                {classTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="teacher">Faculty *</Label>
            <Select 
              value={formData.teacherId} 
              onValueChange={(value) => setFormData({...formData, teacherId: value})}
              required
              disabled={checkingAvailability}
            >
              <SelectTrigger>
                <SelectValue placeholder={
                  checkingAvailability ? "Checking availability..." : "Select Faculty"
                } />
              </SelectTrigger>
              <SelectContent>
                <div className="p-2 text-sm font-medium text-green-600">Available Faculty</div>
                {availableFaculty.map((faculty) => (
                  <SelectItem key={faculty.uid} value={faculty.uid}>
                    <div className="flex items-center justify-between">
                      <span>{faculty.displayName || faculty.email}</span>
                      <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800 text-xs">
                        Available
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
                
                <div className="p-2 text-sm font-medium text-red-600">Busy Faculty</div>
                {facultyMembers.filter(f => !availableFaculty.find(af => af.uid === f.uid)).map((faculty) => (
                  <SelectItem key={faculty.uid} value={faculty.uid} disabled>
                    <div className="flex items-center justify-between opacity-50">
                      <span>{faculty.displayName || faculty.email}</span>
                      <Badge variant="secondary" className="ml-2 bg-red-100 text-red-800 text-xs">
                        Busy
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500 mt-1">
              {checkingAvailability ? 'Checking faculty availability...' : 'Busy faculty members are disabled'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="building">Building *</Label>
              <Select value={selectedBuilding} onValueChange={handleBuildingChange} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select Building" />
                </SelectTrigger>
                <SelectContent>
                  {buildings.map((building) => (
                    <SelectItem key={building.id} value={building.id}>
                      {building.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedBuilding && (
              <div>
                <Label htmlFor="level">Level *</Label>
                <Select value={selectedLevel} onValueChange={handleLevelChange} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Level" />
                  </SelectTrigger>
                  <SelectContent>
                    {levels.map((level) => (
                      <SelectItem key={level.id} value={level.id}>
                        {level.levelName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedLevel && (
              <div>
                <Label htmlFor="classroom">Classroom *</Label>
                <Select 
                  value={selectedClassroom} 
                  onValueChange={(value) => setSelectedClassroom(value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Classroom" />
                  </SelectTrigger>
                  <SelectContent>
                    {classrooms.map((classroom) => (
                      <SelectItem key={classroom.id} value={classroom.id}>
                        {classroom.displayName} (Capacity: {classroom.capacity})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </>
      )}

      <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg">
        <Switch
          id="isRecurring"
          checked={formData.isRecurring}
          onCheckedChange={(checked) => setFormData({...formData, isRecurring: checked})}
        />
        <Label htmlFor="isRecurring" className="cursor-pointer">
          <span className="font-medium">Recurring Weekly</span>
        </Label>
      </div>

      {formData.isRecurring && (
        <div className="grid grid-cols-2 gap-4 p-3 bg-blue-50 rounded-lg">
          <div>
            <Label htmlFor="startDate">Start Date *</Label>
            <Input
              type="date"
              id="startDate"
              value={formData.startDate}
              onChange={(e) => setFormData({...formData, startDate: e.target.value})}
              required
            />
          </div>
          <div>
            <Label htmlFor="endDate">End Date *</Label>
            <Input
              type="date"
              id="endDate"
              value={formData.endDate}
              onChange={(e) => setFormData({...formData, endDate: e.target.value})}
              required
            />
          </div>
        </div>
      )}

      <div className="flex justify-end space-x-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{entry ? 'Update' : 'Add'} Entry</Button>
      </div>
    </form>
  )
}

// View Class Form Component
function ViewClassForm({ day, time, entry, subjects, facultyMembers, classrooms, onClose }: ViewClassFormProps) {
  if (!entry) return null

  const subject = entry.isBreak ? null : subjects.find(s => s.subject_id === entry.subjectId)
  const faculty = entry.isBreak ? null : facultyMembers.find(f => f.uid === entry.teacherId)
  const classroom = entry.isBreak ? null : classrooms.find(c => c.id === entry.classroomId)
  const classType = classTypes.find(t => t.value === entry.classType) || classTypes[0]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="font-semibold">Day</Label>
          <p>{day}</p>
        </div>
        <div>
          <Label className="font-semibold">Time Slot</Label>
          <p>{time}</p>
        </div>
      </div>

      {entry.isBreak ? (
        <div>
          <Label className="font-semibold">Break Title</Label>
          <p className="font-medium">{entry.breakTitle || 'Break'}</p>
        </div>
      ) : (
        <>
          <div>
            <Label className="font-semibold">Subject</Label>
            <p className="font-medium">{subject?.subject_name || 'Unknown Subject'}</p>
            {subject?.subject_code && (
              <p className="text-sm text-gray-600">Code: {subject.subject_code}</p>
            )}
          </div>

          <div>
            <Label className="font-semibold">Class Type</Label>
            <Badge className={classType.badgeColor}>{classType.label}</Badge>
          </div>

          <div>
            <Label className="font-semibold">Faculty</Label>
            <p className="font-medium">{faculty?.displayName || faculty?.email || 'Unknown Faculty'}</p>
          </div>

          {classroom && (
            <div>
              <Label className="font-semibold">Classroom</Label>
              <p className="font-medium">{classroom.displayName}</p>
              <p className="text-sm text-gray-600">Capacity: {classroom.capacity} students</p>
            </div>
          )}
        </>
      )}

      <div>
        <Label className="font-semibold">Duration</Label>
        <p>{entry.startTime} - {entry.endTime}</p>
      </div>

      {entry.isRecurring && (
        <div>
          <Label className="font-semibold">Schedule Type</Label>
          <p>Recurring Weekly</p>
          {entry.startDate && entry.endDate && (
            <p className="text-sm text-gray-600">
              From {new Date(entry.startDate).toLocaleDateString()} to {new Date(entry.endDate).toLocaleDateString()}
            </p>
          )}
        </div>
      )}

      <div className="flex justify-end pt-4 border-t">
        <Button type="button" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  )
}

// Generate Timetable Form Component
function GenerateTimetableForm({ courses, departments, subjects, facultyMembers, buildings, onGenerate, onCancel }: GenerateTimetableFormProps) {
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null)
  const [selectedDepartment, setSelectedDepartment] = useState<number | null>(null)
  const [selectedSemester, setSelectedSemester] = useState<string>('')
  const [algorithm, setAlgorithm] = useState('genetic')
  const [constraints, setConstraints] = useState({
    avoidBackToBack: true,
    balanceWorkload: true,
    prioritizeLabs: true,
    maxClassesPerDay: 4,
    minBreakBetweenClasses: 1
  })

  const filteredDepartments = selectedCourse
    ? departments.filter(dept => dept.course_id === selectedCourse)
    : []

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedCourse || !selectedDepartment || !selectedSemester) {
      toast.error('Please select course, department, and semester')
      return
    }

    onGenerate({
      courseId: selectedCourse,
      departmentId: selectedDepartment,
      semester: parseInt(selectedSemester),
      algorithm,
      constraints
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="generateCourse">Course *</Label>
          <Select 
            value={selectedCourse?.toString() || ''} 
            onValueChange={(value) => setSelectedCourse(value ? parseInt(value) : null)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Course" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.course_id} value={course.course_id.toString()}>
                  {course.course_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="generateDepartment">Department *</Label>
          <Select 
            value={selectedDepartment?.toString() || ''} 
            onValueChange={(value) => setSelectedDepartment(value ? parseInt(value) : null)}
            disabled={!selectedCourse}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Department" />
            </SelectTrigger>
            <SelectContent>
              {filteredDepartments.map((dept) => (
                <SelectItem key={dept.department_id} value={dept.department_id.toString()}>
                  {dept.dept_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="generateSemester">Semester *</Label>
          <Select value={selectedSemester} onValueChange={setSelectedSemester}>
            <SelectTrigger>
              <SelectValue placeholder="Select Semester" />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                <SelectItem key={sem} value={sem.toString()}>
                  {sem} Semester
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="algorithm">Algorithm *</Label>
          <Select value={algorithm} onValueChange={setAlgorithm}>
            <SelectTrigger>
              <SelectValue placeholder="Select Algorithm" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="genetic">Genetic Algorithm</SelectItem>
              <SelectItem value="backtracking">Backtracking</SelectItem>
              <SelectItem value="heuristic">Heuristic</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        <Label className="font-semibold">Constraints</Label>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="avoidBackToBack"
              checked={constraints.avoidBackToBack}
              onCheckedChange={(checked) => setConstraints({...constraints, avoidBackToBack: checked})}
            />
            <Label htmlFor="avoidBackToBack" className="cursor-pointer">
              Avoid Back-to-Back Classes
            </Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="balanceWorkload"
              checked={constraints.balanceWorkload}
              onCheckedChange={(checked) => setConstraints({...constraints, balanceWorkload: checked})}
            />
            <Label htmlFor="balanceWorkload" className="cursor-pointer">
              Balance Faculty Workload
            </Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="prioritizeLabs"
              checked={constraints.prioritizeLabs}
              onCheckedChange={(checked) => setConstraints({...constraints, prioritizeLabs: checked})}
            />
            <Label htmlFor="prioritizeLabs" className="cursor-pointer">
              Prioritize Lab Sessions
            </Label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="maxClassesPerDay">Max Classes Per Day</Label>
            <Input
              id="maxClassesPerDay"
              type="number"
              min={1}
              max={8}
              value={constraints.maxClassesPerDay}
              onChange={(e) => setConstraints({...constraints, maxClassesPerDay: parseInt(e.target.value)})}
            />
          </div>

          <div>
            <Label htmlFor="minBreakBetweenClasses">Min Break Between Classes (hours)</Label>
            <Input
              id="minBreakBetweenClasses"
              type="number"
              min={0}
              max={4}
              value={constraints.minBreakBetweenClasses}
              onChange={(e) => setConstraints({...constraints, minBreakBetweenClasses: parseInt(e.target.value)})}
            />
          </div>
        </div>
      </div>

      <Alert className="bg-blue-50 border-blue-200">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          The generation process will automatically resolve conflicts and optimize the timetable based on your constraints.
          This may take a few moments.
        </AlertDescription>
      </Alert>

      <div className="flex justify-end space-x-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Generate Timetable</Button>
      </div>
    </form>
  )
}