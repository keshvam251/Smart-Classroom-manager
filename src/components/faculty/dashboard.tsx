'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { Calendar, Clock, BookOpen, Users, Download, Bell, CheckCircle, GraduationCap, Building2, User, MapPin, BarChart3, Eye, BookMarked, Mail, Phone, Award, ChevronRight, TrendingUp, Save, Recycle } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/context/AuthContext'
import { useCourses } from '@/hooks/useCourses'
import { useDepartments } from '@/hooks/useDepartment'
import { useSubjects } from '@/hooks/useSubjects'
import { getTimetableEntries } from '@/lib/firestore/timetable'
import { getUsersByRole } from '@/lib/firestore/user'
import { getBuildings, getLevelsByBuilding, getClassroomById } from '@/lib/firestore/infrastructure'
import { 
  getFacultyAvailability, 
  updateFacultyAvailability, 
  FacultyAvailability 
} from '@/lib/firestore/availability'
import { 
  createClassSwapRequest, 
  getClassSwapRequestsByFaculty,
  ClassSwapRequest 
} from '@/lib/firestore/classSwap'
import { TimetableEntry } from '@/lib/firestore/timetable'
import { User as UserType } from '@/types/user'
import { Classroom, Building, Level } from '@/lib/firestore/infrastructure'
import { toast } from 'sonner'

interface FacultyDashboardProps {
  onNavigate: (page: string) => void
}

interface ScheduleItem {
  day: string
  time: string
  subject: string
  subjectCode: string
  course: string
  department: string
  room: string
  building: string
  type: string
  semester: number
  isBreak: boolean
  breakTitle?: string
  startTime: string
  endTime: string
}

interface SubjectAssignment {
  subject_id: number
  subject_name: string
  subject_code: string
  credits: number
  course_level: string
  semester: number
  totalHours: number
  classes: string[]
  students: number
  department: string
}

interface AvailabilityState {
  [key: string]: {
    [key: string]: {
      available: boolean
      scheduled: boolean
      conflict: boolean
    }
  }
}

// Class Swap Request Form Component
interface ClassSwapRequestFormProps {
  currentClass: ScheduleItem
  faculty: UserType | null
  department: any
  onSuccess: () => void
}

function ClassSwapRequestForm({ currentClass, faculty, department, onSuccess }: ClassSwapRequestFormProps) {
  const [formData, setFormData] = useState({
    preferredDay: '',
    preferredTime: '',
    reason: '',
    preferredFaculty: ''
  })
  const [loading, setLoading] = useState(false)

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const timeSlots = ['9:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '13:00-14:00', '14:00-15:00', '15:00-16:00', '16:00-17:00']

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!faculty || !department) {
      toast.error('Faculty or department information missing')
      return
    }

    setLoading(true)
    try {
      await createClassSwapRequest({
        facultyId: faculty.uid,
        facultyName: faculty.displayName || faculty.email || 'Unknown Faculty',
        department: department.dept_name,
        originalClass: {
          day: days.indexOf(currentClass.day),
          timeSlot: currentClass.time,
          subject: currentClass.subject,
          subjectCode: currentClass.subjectCode,
          classroom: currentClass.room,
          semester: currentClass.semester,
          course: currentClass.course
        },
        requestedSwap: {
          day: days.indexOf(formData.preferredDay),
          timeSlot: formData.preferredTime,
          reason: formData.reason,
          preferredFaculty: formData.preferredFaculty || undefined
        },
        status: 'pending',
        // createdAt: new Date(),
        // updatedAt: new Date()
      })

      onSuccess()
      setFormData({ preferredDay: '', preferredTime: '', reason: '', preferredFaculty: '' })
      toast.success('Class swap request submitted successfully!')
    } catch (error) {
      console.error('Error submitting swap request:', error)
      toast.error('Failed to submit swap request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Current Class</Label>
        <div className="p-3 bg-gray-50 rounded-lg text-sm mt-1">
          <p className="font-medium">{currentClass.subject} ({currentClass.subjectCode})</p>
          <p>{currentClass.day} {currentClass.time}</p>
          <p>{currentClass.room} • {currentClass.course} Sem {currentClass.semester}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="preferred-day">Preferred Day *</Label>
          <Select 
            value={formData.preferredDay} 
            onValueChange={(value) => setFormData({...formData, preferredDay: value})}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select day" />
            </SelectTrigger>
            <SelectContent>
              {days.map(day => (
                <SelectItem key={day} value={day}>{day}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="preferred-time">Preferred Time *</Label>
          <Select 
            value={formData.preferredTime} 
            onValueChange={(value) => setFormData({...formData, preferredTime: value})}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select time" />
            </SelectTrigger>
            <SelectContent>
              {timeSlots.map(slot => (
                <SelectItem key={slot} value={slot}>{slot}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="reason">Reason for Swap *</Label>
        <Textarea
          id="reason"
          value={formData.reason}
          onChange={(e) => setFormData({...formData, reason: e.target.value})}
          placeholder="Explain why you need to swap this class..."
          required
          rows={3}
        />
      </div>

      <div>
        <Label htmlFor="preferred-faculty">Preferred Faculty (Optional)</Label>
        <Input
          id="preferred-faculty"
          value={formData.preferredFaculty}
          onChange={(e) => setFormData({...formData, preferredFaculty: e.target.value})}
          placeholder="Name of faculty you'd prefer to swap with"
        />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Submitting...' : 'Submit Swap Request'}
      </Button>
    </form>
  )
}

export function FacultyDashboard({ onNavigate }: FacultyDashboardProps) {
  const { user } = useAuth()
  const { courses, loading: coursesLoading } = useCourses()
  const { departments, loading: deptsLoading } = useDepartments()
  const { subjects, loading: subjectsLoading } = useSubjects()
  
  const [timetableEntries, setTimetableEntries] = useState<TimetableEntry[]>([])
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [buildings, setBuildings] = useState<Building[]>([])
  const [levels, setLevels] = useState<Level[]>([])
  const [students, setStudents] = useState<UserType[]>([])
  const [classSwapRequests, setClassSwapRequests] = useState<ClassSwapRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [availability, setAvailability] = useState<AvailabilityState>({})
  const [saving, setSaving] = useState(false)

  // Get faculty's department and details
  const facultyDepartment = departments.find(d => d.dept_name === user?.department)
  const facultySubjects = subjects.filter(subj => 
    subj.department_ids?.includes(facultyDepartment?.department_id || 0)
  )

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const timeSlots = ['9:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '13:00-14:00', '14:00-15:00', '15:00-16:00', '16:00-17:00']

  // Load all necessary data
  useEffect(() => {
    if (user) {
      loadDashboardData()
    }
  }, [user, courses, departments, subjects])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      if (!user) {
        toast.error('User not found')
        return
      }

      // Load timetable entries for this faculty
      const allEntries: TimetableEntry[] = []
      
      // Get all departments this faculty might teach in
      const relevantDepartments = departments.filter(dept => 
        facultySubjects.some(subj => subj.department_ids?.includes(dept.department_id))
      )

      // Load timetable entries for each relevant department and semester
      for (const dept of relevantDepartments) {
        for (let semester = 1; semester <= 8; semester++) {
          try {
            const entries = await getTimetableEntries(
              dept.course_id,
              dept.department_id,
              semester
            )
            // Filter entries for this faculty
            const facultyEntries = entries.filter(entry => entry.teacherId === user.uid)
            allEntries.push(...facultyEntries)
          } catch (error) {
            // Skip if no entries found for this semester
            continue
          }
        }
      }
      
      setTimetableEntries(allEntries)

      // Load buildings
      const buildingsData = await getBuildings()
      setBuildings(buildingsData)

      // Load classrooms from timetable entries
      const classroomIds = [...new Set(allEntries
        .map(entry => entry.classroomId)
        .filter((id): id is string => id !== null && id !== undefined)
      )]
      
      const classroomPromises = classroomIds.map(id => getClassroomById(id))
      const classroomResults = await Promise.allSettled(classroomPromises)
      const validClassrooms = classroomResults
        .filter(result => result.status === 'fulfilled' && result.value !== null)
        .map(result => (result as PromiseFulfilledResult<Classroom | null>).value) as Classroom[]
      setClassrooms(validClassrooms)

      // Load levels
      const allLevels: Level[] = []
      for (const building of buildingsData) {
        try {
          const levelsData = await getLevelsByBuilding(building.id)
          allLevels.push(...levelsData)
        } catch (error) {
          console.error(`Error loading levels for building ${building.name}:`, error)
        }
      }
      setLevels(allLevels)

      // Load students from faculty's department
      if (facultyDepartment) {
        try {
          const studentsData = await getUsersByRole('student')
          const departmentStudents = studentsData.filter(student => 
            student.department === facultyDepartment.dept_name
          )
          setStudents(departmentStudents)
        } catch (error) {
          console.error('Error loading students:', error)
        }
      }

      // Load class swap requests for this faculty
      try {
        const swapRequests = await getClassSwapRequestsByFaculty(user.uid)
        setClassSwapRequests(swapRequests)
      } catch (error) {
        console.error('Error loading class swap requests:', error)
      }

      // Load faculty availability
      await loadFacultyAvailability(allEntries)

    } catch (error) {
      console.error('Error loading faculty dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  // Load faculty availability and mark scheduled slots
  const loadFacultyAvailability = async (entries: TimetableEntry[]) => {
    try {
      if (!user) return

      // Get saved availability from Firestore
      const savedAvailability = await getFacultyAvailability(user.uid)
      
      const initialAvailability: AvailabilityState = {}
      
      days.forEach((day, dayIndex) => {
        const dayKey = day.toLowerCase()
        initialAvailability[dayKey] = {}
        
        timeSlots.forEach(slot => {
          // Check if faculty has scheduled class at this time
          const hasScheduledClass = entries.some(entry => {
            const entryDayIndex = entry.day
            const entryTime = `${entry.startTime}-${entry.endTime}`
            return entryDayIndex === dayIndex && entryTime === slot
          })

          // Get saved availability or default to true
          const savedSlot = savedAvailability?.availability?.[dayKey]?.[slot]
          
          initialAvailability[dayKey][slot] = {
            available: savedSlot?.available ?? true,
            scheduled: hasScheduledClass,
            conflict: hasScheduledClass && (savedSlot?.available ?? true)
          }
        })
      })

      setAvailability(initialAvailability)
    } catch (error) {
      console.error('Error loading faculty availability:', error)
    }
  }

  // Get classroom details by ID
  const getClassroomDetails = (classroomId: string) => {
    const classroom = classrooms.find(c => c.id === classroomId)
    if (!classroom) return null

    const building = buildings.find(b => b.id === classroom.buildingId)
    const level = levels.find(l => l.id === classroom.levelId)

    return {
      ...classroom,
      buildingName: building?.name || 'Unknown Building',
      levelName: level?.levelName || 'Unknown Level'
    }
  }

  // Calculate statistics
  const calculateStats = () => {
    const totalClasses = timetableEntries.filter(entry => !entry.isBreak).length
    const assignedSubjects = [...new Set(timetableEntries
      .filter(entry => !entry.isBreak && entry.subjectId !== null)
      .map(entry => entry.subjectId)
    )].length
    const weeklyHours = totalClasses
    const totalStudents = students.length
    const maxHours = user?.teachingLoad?.maxHoursPerWeek || 18
    const currentHours = Math.min(weeklyHours, maxHours)
    const utilization = maxHours > 0 ? Math.round((currentHours / maxHours) * 100) : 0

    return {
      totalClasses,
      assignedSubjects,
      weeklyHours,
      totalStudents,
      maxHours,
      currentHours,
      utilization
    }
  }

  const stats = calculateStats()

  // Get faculty's weekly schedule
  const getWeeklySchedule = (): ScheduleItem[] => {
    const schedule: ScheduleItem[] = []
    
    days.forEach((day, dayIndex) => {
      const dayEntries = timetableEntries
        .filter(entry => entry.day === dayIndex)
        .map(entry => {
          const subject = subjects.find(s => s.subject_id === entry.subjectId)
          const classroomDetails = getClassroomDetails(entry.classroomId)
          const course = courses.find(c => c.course_id === entry.courseId)
          const department = departments.find(d => d.department_id === entry.departmentId)

          return {
            day,
            time: `${entry.startTime}-${entry.endTime}`,
            subject: subject?.subject_name || 'Unknown Subject',
            subjectCode: subject?.subject_code || '',
            course: course?.course_name || 'Unknown Course',
            department: department?.dept_name || 'Unknown Department',
            room: classroomDetails?.displayName || classroomDetails?.classroomNumber || 'Unknown Room',
            building: classroomDetails?.buildingName || 'Unknown Building',
            type: subject?.subject_name?.toLowerCase().includes('lab') ? 'Lab' : 'Theory',
            semester: entry.semester,
            isBreak: entry.isBreak || false,
            breakTitle: entry.breakTitle,
            startTime: entry.startTime,
            endTime: entry.endTime
          }
        })
        .sort((a, b) => a.time.localeCompare(b.time))

      schedule.push(...dayEntries)
    })

    return schedule
  }

  // Get today's classes
  const getTodaysClasses = (): ScheduleItem[] => {
    const today = new Date().getDay()
    const dayIndex = today === 0 ? 6 : today - 1
    
    return getWeeklySchedule().filter(item => {
      const scheduleDayIndex = days.findIndex(d => d === item.day)
      return scheduleDayIndex === dayIndex
    })
  }

  // Get assigned subjects with details
  const getAssignedSubjects = (): SubjectAssignment[] => {
    const subjectMap = new Map<number, SubjectAssignment>()
    
    timetableEntries.forEach(entry => {
      if (entry.isBreak || entry.subjectId === null) return
      
      const subject = subjects.find(s => s.subject_id === entry.subjectId)
      if (!subject) return
      
      if (!subjectMap.has(subject.subject_id)) {
        subjectMap.set(subject.subject_id, {
          subject_id: subject.subject_id,
          subject_name: subject.subject_name,
          subject_code: subject.subject_code,
          credits: subject.credits,
          course_level: subject.course_level,
          semester: entry.semester,
          totalHours: 0,
          classes: [],
          students: 0,
          department: departments.find(d => d.department_id === entry.departmentId)?.dept_name || 'Unknown'
        })
      }
      
      const subjectData = subjectMap.get(subject.subject_id)!
      subjectData.totalHours += 1
      
      // Add unique class identifier
      const classId = `${entry.courseId}-${entry.departmentId}-${entry.semester}`
      if (!subjectData.classes.includes(classId)) {
        subjectData.classes.push(classId)
      }
    })
    
    return Array.from(subjectMap.values()).map(subj => ({
      ...subj,
      students: Math.floor(Math.random() * 60) + 20 // Mock data for demonstration
    }))
  }

  // Toggle availability for a specific slot
  const toggleAvailability = (day: string, slot: string) => {
    setAvailability((prev: AvailabilityState) => {
      const dayAvailability = prev[day]?.[slot]
      
      // Don't allow changing availability for scheduled slots
      if (dayAvailability?.scheduled) {
        toast.warning('Cannot change availability for scheduled classes')
        return prev
      }

      return {
        ...prev,
        [day]: {
          ...prev[day],
          [slot]: {
            ...dayAvailability,
            available: !dayAvailability?.available,
            conflict: false
          }
        }
      }
    })
  }

  // Save availability to Firestore
  const saveAvailability = async () => {
    if (!user) {
      toast.error('User not found')
      return
    }

    try {
      setSaving(true)
      
      // Prepare availability data for Firestore
      const availabilityData: FacultyAvailability = {
        facultyId: user.uid,
        availability: {},
        lastUpdated: new Date()
      }

      // Convert availability state to Firestore format
      Object.keys(availability).forEach(day => {
        availabilityData.availability[day] = {}
        Object.keys(availability[day]).forEach(slot => {
          availabilityData.availability[day][slot] = {
            available: availability[day][slot].available,
            scheduled: availability[day][slot].scheduled
          }
        })
      })

      await updateFacultyAvailability(user.uid, availabilityData)
      toast.success('Availability preferences saved successfully')
    } catch (error) {
      console.error('Error saving availability:', error)
      toast.error('Failed to save availability preferences')
    } finally {
      setSaving(false)
    }
  }

  // Get schedule for a specific day
  const getScheduleForDay = (day: string): ScheduleItem[] => {
    return getWeeklySchedule().filter(item => item.day.toLowerCase() === day.toLowerCase())
  }

  // Download schedule
  const downloadSchedule = (format: 'pdf' | 'excel') => {
    toast.info(`Downloading schedule as ${format.toUpperCase()}`)
  }

  // Handle swap request success
  const handleSwapRequestSuccess = () => {
    loadDashboardData() // Refresh data to show the new request
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your faculty dashboard...</p>
        </div>
      </div>
    )
  }

  const assignedSubjects = getAssignedSubjects()
  const weeklySchedule = getWeeklySchedule()
  const todaysClasses = getTodaysClasses()
  const pendingSwapRequests = classSwapRequests.filter(req => req.status === 'pending')
  const recentSwapRequests = classSwapRequests.slice(0, 3) // Show only recent 3 requests

  // Sample notifications
  const notifications = [
    { 
      id: 1, 
      message: 'Timetable updated for your classes', 
      time: '2 hours ago', 
      type: 'info',
      priority: 'high',
      icon: Calendar
    },
    { 
      id: 2, 
      message: 'Room changed for your Thursday class', 
      time: '5 hours ago', 
      type: 'warning',
      priority: 'medium',
      icon: MapPin
    },
    { 
      id: 3, 
      message: 'New lab equipment installed in your assigned lab', 
      time: '1 day ago', 
      type: 'success',
      priority: 'low',
      icon: Award
    }
  ]

  const facultyStats = [
    { 
      title: 'Teaching Hours', 
      value: `${stats.currentHours}h`, 
      total: `${stats.maxHours}h`, 
      change: `${stats.utilization}% utilization`, 
      icon: Clock, 
      color: 'from-blue-500 to-blue-600',
      progress: stats.utilization,
      trend: stats.utilization > 80 ? 'up' : stats.utilization < 50 ? 'down' : 'stable'
    },
    { 
      title: 'Assigned Subjects', 
      value: stats.assignedSubjects.toString(), 
      change: 'Active this semester', 
      icon: BookOpen, 
      color: 'from-green-500 to-green-600',
      trend: 'up'
    },
    { 
      title: 'Weekly Classes', 
      value: stats.totalClasses.toString(), 
      change: 'Across all courses', 
      icon: Users, 
      color: 'from-purple-500 to-purple-600',
      trend: 'stable'
    },
    { 
      title: 'Total Students', 
      value: stats.totalStudents.toString(), 
      change: 'In your classes', 
      icon: GraduationCap, 
      color: 'from-orange-500 to-orange-600',
      trend: 'up'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div className="space-y-3">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-white rounded-xl shadow-lg border border-blue-100">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text ">
                Faculty Dashboard
              </h1>
              <p className="text-gray-600 mt-1">Welcome back, {user?.displayName || 'Professor'}!</p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Badge variant="secondary" className="flex items-center gap-1 bg-blue-100 text-blue-700">
              <Building2 className="h-3 w-3" />
              {facultyDepartment?.dept_name || 'No Department'}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1 bg-green-100 text-green-700">
              <Award className="h-3 w-3" />
              {user?.designation || 'Faculty'}
            </Badge>
            <Badge variant="outline" className="bg-white/80">ID: {user?.employeeId || 'N/A'}</Badge>
            <Badge variant="outline" className="bg-white/80">Exp: {user?.experienceYears || '0'}y</Badge>
            {user?.officeRoom && (
              <Badge variant="outline" className="bg-white/80">Office: {user.officeRoom}</Badge>
            )}
          </div>
        </div>
        
        <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-3">
          <Button 
            onClick={() => onNavigate('timetable')} 
            className="bg-white text-blue-600 hover:bg-blue-50 border border-blue-200 shadow-sm"
          >
            <Calendar className="h-4 w-4 mr-2" />
            Manage Timetable
          </Button>
          <div className="flex gap-2">
            <Button 
              onClick={() => downloadSchedule('pdf')} 
              variant="outline" 
              size="sm"
              className="bg-white/80 border-gray-300"
            >
              <Download className="h-4 w-4 mr-1" />
              PDF
            </Button>
            <Button 
              onClick={() => downloadSchedule('excel')} 
              variant="outline" 
              size="sm"
              className="bg-white/80 border-gray-300"
            >
              <Download className="h-4 w-4 mr-1" />
              Excel
            </Button>
          </div>
        </div>
      </div>

      {/* Faculty Information Card */}
      <Card className="border-0 shadow-xl bg-gradient-to-r from-white to-blue-50/50 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <User className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Faculty Name</p>
                  <p className="font-semibold text-gray-900">{user?.displayName || 'Not Set'}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Mail className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-semibold text-gray-900">{user?.email}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <BookMarked className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Specialization</p>
                  <p className="font-semibold text-gray-900">{user?.specialization || 'Not Specified'}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Award className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Qualifications</p>
                  <p className="font-semibold text-gray-900 text-sm">
                    {user?.qualifications?.slice(0, 2).join(', ') || 'Not Specified'}
                    {user?.qualifications && user.qualifications.length > 2 && '...'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Phone className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Contact</p>
                  <p className="font-semibold text-gray-900">{user?.contactNumber || 'Not Provided'}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-indigo-100 rounded-lg">
                  <Clock className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Leave Balance</p>
                  <p className="font-semibold text-gray-900">{user?.leaveBalance || '0'} days</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-teal-100 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-teal-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Teaching Load</p>
                  <p className="font-semibold text-gray-900">{stats.currentHours}h / {stats.maxHours}h</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-pink-100 rounded-lg">
                  <BookOpen className="h-5 w-5 text-pink-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Subjects</p>
                  <p className="font-semibold text-gray-900">{assignedSubjects.length} assigned</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {facultyStats.map((stat, index) => {
          const IconComponent = stat.icon
          return (
            <Card key={index} className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <div className="flex items-baseline space-x-1">
                      <p className="text-2xl md:text-3xl font-bold text-gray-900">{stat.value}</p>
                      {stat.total && <p className="text-lg text-gray-500">/{stat.total}</p>}
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingUp className={`h-3 w-3 ${stat.trend === 'up' ? 'text-green-500' : stat.trend === 'down' ? 'text-red-500' : 'text-gray-500'}`} />
                      <p className="text-xs text-gray-500">{stat.change}</p>
                    </div>
                  </div>
                  <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color} shadow-lg`}>
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                </div>
                {stat.progress !== undefined && (
                  <div className="mt-3">
                    <Progress value={stat.progress} className="h-2" />
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <Card className="lg:col-span-2 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center text-xl">
                  <Calendar className="h-5 w-5 mr-2 text-blue-600" />
                  Today's Schedule
                </CardTitle>
                <CardDescription>
                  {new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </CardDescription>
              </div>
              <Badge variant="outline" className="flex items-center gap-1 bg-blue-50">
                {todaysClasses.length} classes today
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {todaysClasses.length > 0 ? (
              todaysClasses.map((schedule, index) => (
                <div 
                  key={index} 
                  className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 hover:shadow-md transition-all duration-200 group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-3">
                        <h4 className="font-semibold text-gray-900 text-lg group-hover:text-blue-600 transition-colors">
                          {schedule.subject}
                        </h4>
                        <Badge variant={schedule.type === 'Lab' ? 'secondary' : 'default'} className="text-xs">
                          {schedule.type}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-blue-500" />
                            <span className="font-medium">{schedule.time}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4 text-green-500" />
                            <span>{schedule.room} • {schedule.building}</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <BookMarked className="h-4 w-4 text-purple-500" />
                            <span>{schedule.course} - Sem {schedule.semester}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Building2 className="h-4 w-4 text-orange-500" />
                            <span>{schedule.department}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="ml-2">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">No classes today!</p>
                <p className="text-sm">Enjoy your free day</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notifications & Quick Stats */}
        <div className="space-y-6">
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center text-lg">
                <Bell className="h-5 w-5 mr-2 text-blue-600" />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {notifications.map((notification) => {
                const IconComponent = notification.icon
                return (
                  <div 
                    key={notification.id} 
                    className="p-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <IconComponent className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm text-gray-900 font-medium">{notification.message}</p>
                          <Badge 
                            variant={
                              notification.priority === 'high' ? 'destructive' :
                              notification.priority === 'medium' ? 'default' : 'secondary'
                            } 
                            className="text-xs"
                          >
                            {notification.priority}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500">{notification.time}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
              <Button variant="outline" className="w-full text-sm border-gray-200">
                View All Notifications
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="border-0 shadow-lg bg-gradient-to-r from-green-50 to-emerald-50">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center text-lg">
                <BarChart3 className="h-5 w-5 mr-2 text-green-600" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center p-2 bg-white/50 rounded-lg">
                <span className="text-sm text-gray-600">Teaching Load</span>
                <Badge variant="secondary" className="bg-green-100 text-green-700">
                  {stats.currentHours}/{stats.maxHours}h
                </Badge>
              </div>
              <div className="flex justify-between items-center p-2 bg-white/50 rounded-lg">
                <span className="text-sm text-gray-600">Subject Variety</span>
                <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                  {assignedSubjects.length} subjects
                </Badge>
              </div>
              <div className="flex justify-between items-center p-2 bg-white/50 rounded-lg">
                <span className="text-sm text-gray-600">Student Reach</span>
                <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                  {stats.totalStudents} students
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Class Swap Request Section */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <Recycle className="h-5 w-5 mr-2 text-blue-600" />
            Class Swap Requests
          </CardTitle>
          <CardDescription>
            Request to swap your classes with other faculty members (requires HOD approval)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Current Today's Classes with Swap Option */}
            {todaysClasses.length > 0 ? (
              todaysClasses.map((classItem, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{classItem.subject}</h4>
                    <div className="text-sm text-gray-600">
                      <span>{classItem.time} • {classItem.room} • {classItem.course} Sem {classItem.semester}</span>
                    </div>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Recycle className="h-4 w-4 mr-1" />
                        Request Swap
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Request Class Swap</DialogTitle>
                        <DialogDescription>
                          Request to swap this class with another time slot
                        </DialogDescription>
                      </DialogHeader>
                      <ClassSwapRequestForm 
                        currentClass={classItem}
                        faculty={user}
                        department={facultyDepartment}
                        onSuccess={handleSwapRequestSuccess}
                      />
                    </DialogContent>
                  </Dialog>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-gray-500">
                <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No classes scheduled for today</p>
                <p className="text-sm">Class swap requests can be made for today's classes</p>
              </div>
            )}

            {/* Previous Swap Requests */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">Your Recent Swap Requests</h4>
                <Badge variant="outline" className="bg-blue-50">
                  {pendingSwapRequests.length} pending
                </Badge>
              </div>
              <div className="space-y-2">
                {recentSwapRequests.length > 0 ? (
                  recentSwapRequests.map((request) => (
                    <div key={request.id} className="p-3 bg-gray-50 rounded-lg text-sm">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">
                          {request.originalClass.subject} - {days[request.originalClass.day]} {request.originalClass.timeSlot}
                        </span>
                        <Badge variant={
                          request.status === 'approved' ? 'default' :
                          request.status === 'rejected' ? 'destructive' : 'secondary'
                        }>
                          {request.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        Requested: {days[request.requestedSwap.day]} {request.requestedSwap.timeSlot}
                        {request.reviewedBy && ` • Reviewed by HOD`}
                      </p>
                      {request.reviewNotes && (
                        <p className="text-xs text-gray-500 mt-1">Notes: {request.reviewNotes}</p>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500 text-sm">
                    No swap requests yet. Request a class swap above.
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Schedule */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <Calendar className="h-5 w-5 mr-2 text-blue-600" />
            Weekly Teaching Schedule
          </CardTitle>
          <CardDescription>Your complete teaching schedule for the week</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={days[0].toLowerCase()} className="w-full">
            <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 bg-gray-100/50 p-1 rounded-lg">
              {days.map(day => (
                <TabsTrigger 
                  key={day} 
                  value={day.toLowerCase()}
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md text-sm"
                >
                  {day.substring(0, 3)}
                </TabsTrigger>
              ))}
            </TabsList>
            
            {days.map(day => {
              const daySchedule = getScheduleForDay(day)
              return (
                <TabsContent key={day} value={day.toLowerCase()} className="space-y-3 mt-4">
                  {daySchedule.length > 0 ? (
                    daySchedule.map((schedule, index) => (
                      <div 
                        key={index} 
                        className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 hover:shadow-md transition-all duration-200"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h4 className="font-semibold text-gray-900 text-sm">{schedule.subject}</h4>
                              <Badge variant={schedule.type === 'Lab' ? 'secondary' : 'default'} className="text-xs">
                                {schedule.type}
                              </Badge>
                              {schedule.subjectCode && (
                                <Badge variant="outline" className="text-xs bg-white">
                                  {schedule.subjectCode}
                                </Badge>
                              )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-gray-600">
                              <div className="flex items-center space-x-1">
                                <Clock className="h-3 w-3" />
                                <span>{schedule.time}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <MapPin className="h-3 w-3" />
                                <span>{schedule.room}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <BookMarked className="h-3 w-3" />
                                <span>{schedule.course} - Sem {schedule.semester}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No classes scheduled for {day}</p>
                    </div>
                  )}
                </TabsContent>
              )
            })}
          </Tabs>
        </CardContent>
      </Card>

      {/* Assigned Subjects */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <BookOpen className="h-5 w-5 mr-2 text-blue-600" />
            Assigned Subjects ({assignedSubjects.length})
          </CardTitle>
          <CardDescription>Subjects you are currently teaching across all semesters</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assignedSubjects.map((subject) => (
              <div 
                key={subject.subject_id} 
                className="p-4 rounded-xl bg-gradient-to-br from-white to-blue-50 border border-blue-100 hover:shadow-lg transition-all duration-200 group hover:border-blue-200"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {subject.subject_name}
                  </h4>
                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                    {subject.subject_code}
                  </Badge>
                </div>
                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex justify-between items-center">
                    <span>Department:</span>
                    <span className="font-medium text-gray-900">{subject.department}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Semester:</span>
                    <Badge variant="secondary" className="text-xs">Sem {subject.semester}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Level:</span>
                    <span className="font-medium">{subject.course_level}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Credits:</span>
                    <Badge variant="outline" className="text-xs">{subject.credits}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Weekly Hours:</span>
                    <span className="font-medium text-blue-600">{subject.totalHours}h</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Classes:</span>
                    <span className="font-medium">{subject.classes.length}</span>
                  </div>
                </div>
              </div>
            ))}
            {assignedSubjects.length === 0 && (
              <div className="col-span-full text-center py-8 text-gray-500">
                <BookOpen className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">No subjects assigned</p>
                <p className="text-sm">Contact your HOD for subject assignments</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Availability Management */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <Clock className="h-5 w-5 mr-2 text-blue-600" />
            Availability Management
          </CardTitle>
          <CardDescription>
            Mark your available time slots. Scheduled classes are automatically marked as busy and cannot be changed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Header Row */}
              <div className="grid grid-cols-9 gap-2 mb-4">
                <div className="text-sm text-gray-600 p-2 font-medium">Time/Day</div>
                {days.map(day => (
                  <div key={day} className="text-sm text-center text-gray-600 p-2 font-medium">
                    {day}
                  </div>
                ))}
              </div>
              
              {/* Time Slots Grid */}
              {timeSlots.map(slot => (
                <div key={slot} className="grid grid-cols-9 gap-2 mb-2">
                  <div className="text-sm text-gray-900 p-2 font-medium flex items-center justify-center bg-gray-50 rounded">
                    {slot}
                  </div>
                  {days.map(day => {
                    const dayKey = day.toLowerCase()
                    const slotData = availability[dayKey]?.[slot]
                    const isScheduled = slotData?.scheduled
                    const isAvailable = slotData?.available
                    const hasConflict = slotData?.conflict
                    
                    return (
                      <div 
                        key={`${day}-${slot}`} 
                        className={`p-3 rounded-lg border-2 text-center transition-all duration-200 ${
                          isScheduled 
                            ? 'bg-red-50 border-red-200 cursor-not-allowed' 
                            : isAvailable 
                              ? 'bg-green-50 border-green-200 cursor-pointer hover:shadow-md' 
                              : 'bg-gray-100 border-gray-200 cursor-pointer hover:shadow-md'
                        } ${hasConflict ? 'ring-2 ring-red-300' : ''}`}
                        onClick={() => !isScheduled && toggleAvailability(dayKey, slot)}
                      >
                        <div className="flex flex-col items-center justify-center h-full">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center mb-1 ${
                            isScheduled 
                              ? 'bg-red-500 text-white' 
                              : isAvailable 
                                ? 'bg-green-500 text-white' 
                                : 'bg-gray-400 text-white'
                          }`}>
                            {isScheduled ? '✕' : isAvailable ? '✓' : '−'}
                          </div>
                          <span className="text-xs font-medium">
                            {isScheduled ? 'Busy' : isAvailable ? 'Free' : 'Unavailable'}
                          </span>
                          {hasConflict && (
                            <span className="text-xs text-red-600 mt-1">Conflict!</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          
          {/* Legend */}
          <div className="mt-6 flex flex-wrap gap-4 justify-center mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <span className="text-xs text-gray-600">Available for assignment</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <span className="text-xs text-gray-600">Scheduled class (Busy)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
              <span className="text-xs text-gray-600">Not available</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-white border-2 border-red-500 rounded-full"></div>
              <span className="text-xs text-gray-600">Availability conflict</span>
            </div>
          </div>
          
          <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-between items-center pt-4 border-t">
            <div className="text-sm text-gray-600">
              <p>• Click on slots to toggle availability (except scheduled classes)</p>
              <p>• Scheduled classes are automatically marked as busy</p>
              <p>• Conflicts occur when scheduled classes overlap with available slots</p>
            </div>
            <Button 
              onClick={saveAvailability} 
              disabled={saving}
              className="bg-green-600 hover:bg-green-700 shadow-sm"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Availability'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}