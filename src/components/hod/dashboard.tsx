'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Users, BookOpen, Calendar, Check, X, Clock, Plus, Edit, Trash2, AlertCircle, Recycle, Eye, BarChart3, Download, RefreshCw } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useAuth } from '@/context/AuthContext'
import { useCourses } from '@/hooks/useCourses'
import { useDepartments } from '@/hooks/useDepartment'
import { useSubjects } from '@/hooks/useSubjects'
import { getUsersByRole } from '@/lib/firestore/user'
import { getTimetableEntries } from '@/lib/firestore/timetable'
import { 
  createClassSwapRequest, 
  getClassSwapRequestsByDepartment, 
  updateClassSwapRequest,
  ClassSwapRequest 
} from '@/lib/firestore/classSwap'
import { User as UserType } from '@/types/user'
import { TimetableEntry } from '@/lib/firestore/timetable'
import { toast } from 'sonner'

interface HODDashboardProps {
  onNavigate: (page: string) => void
}

export function HODDashboard({ onNavigate }: HODDashboardProps) {
  const { user } = useAuth()
  const { courses, loading: coursesLoading } = useCourses()
  const { departments, loading: deptsLoading } = useDepartments()
  const { subjects, loading: subjectsLoading } = useSubjects()
  
  const [facultyMembers, setFacultyMembers] = useState<UserType[]>([])
  const [classSwapRequests, setClassSwapRequests] = useState<ClassSwapRequest[]>([])
  const [timetableEntries, setTimetableEntries] = useState<TimetableEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  // Get HOD's department
  const hodDepartment = departments.find(d => d.dept_name === user?.department)
  const departmentCourses = courses.filter(c => hodDepartment?.course_id === c.course_id)
  const departmentSubjects = subjects.filter(s => 
    s.department_ids?.includes(hodDepartment?.department_id || 0)
  )

  // Form states
  const [facultyFormData, setFacultyFormData] = useState({
    name: '',
    email: '',
    department: hodDepartment?.dept_name || '',
    specialization: '',
    maxHours: '18'
  })

  const [subjectFormData, setSubjectFormData] = useState({
    name: '',
    code: '',
    type: 'theory',
    hoursPerWeek: '3',
    semester: '1',
    credits: '3'
  })

  const [swapReviewData, setSwapReviewData] = useState({
    notes: '',
    action: 'approve' as 'approve' | 'reject'
  })

  // Load data on component mount
  useEffect(() => {
    if (user && hodDepartment) {
      loadDashboardData()
    }
  }, [user, hodDepartment, departments])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      if (!hodDepartment) {
        toast.error('Department not found')
        return
      }

      // Load faculty members for the department
      const facultyData = await getUsersByRole('faculty', hodDepartment.dept_name)
      setFacultyMembers(facultyData)

      // Load class swap requests
      const swapRequests = await getClassSwapRequestsByDepartment(hodDepartment.dept_name)
      setClassSwapRequests(swapRequests)

      // Load timetable entries for the department
      const entries: TimetableEntry[] = []
      for (let semester = 1; semester <= 8; semester++) {
        try {
          const semesterEntries = await getTimetableEntries(
            hodDepartment.course_id,
            hodDepartment.department_id,
            semester
          )
          entries.push(...semesterEntries)
        } catch (error) {
          console.error(`Error loading timetable for semester ${semester}:`, error)
        }
      }
      setTimetableEntries(entries)

    } catch (error) {
      console.error('Error loading HOD dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  // Calculate department statistics
  const calculateStats = () => {
    const totalFaculty = facultyMembers.length
    const activeSubjects = departmentSubjects.length
    const pendingApprovals = classSwapRequests.filter(req => req.status === 'pending').length
    const totalClasses = timetableEntries.filter(entry => !entry.isBreak).length

    return {
      totalFaculty,
      activeSubjects,
      pendingApprovals,
      totalClasses,
      utilizationRate: Math.round((totalClasses / (6 * 8)) * 100) // 6 days * 8 periods
    }
  }

  const stats = calculateStats()

  const handleFacultySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // In a real implementation, you would create the faculty user here
      toast.success('Faculty member added successfully')
      setFacultyFormData({
        name: '',
        email: '',
        department: hodDepartment?.dept_name || '',
        specialization: '',
        maxHours: '18'
      })
    } catch (error) {
      toast.error('Failed to add faculty member')
    }
  }

  const handleSubjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // In a real implementation, you would create the subject here
      toast.success('Subject added successfully')
      setSubjectFormData({
        name: '',
        code: '',
        type: 'theory',
        hoursPerWeek: '3',
        semester: '1',
        credits: '3'
      })
    } catch (error) {
      toast.error('Failed to add subject')
    }
  }

  const handleSwapAction = async (requestId: string, action: 'approve' | 'reject') => {
    try {
      if (action === 'approve') {
        await updateClassSwapRequest(requestId, {
          status: 'approved',
          reviewedBy: user?.uid || '',
          reviewNotes: swapReviewData.notes
        })
        toast.success('Class swap approved successfully')
      } else {
        await updateClassSwapRequest(requestId, {
          status: 'rejected',
          reviewedBy: user?.uid || '',
          reviewNotes: swapReviewData.notes
        })
        toast.success('Class swap rejected')
      }
      
      setSwapReviewData({ notes: '', action: 'approve' })
      await loadDashboardData() // Refresh data
    } catch (error) {
      toast.error(`Failed to ${action} class swap`)
    }
  }

  const downloadDepartmentReport = () => {
    toast.info('Generating department report...')
    // Implementation for report generation would go here
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading HOD dashboard...</p>
        </div>
      </div>
    )
  }

  const departmentStats = [
    { 
      title: 'Total Faculty', 
      value: stats.totalFaculty.toString(), 
      change: 'Active members', 
      icon: Users, 
      color: 'bg-blue-500' 
    },
    { 
      title: 'Active Subjects', 
      value: stats.activeSubjects.toString(), 
      change: 'Across all semesters', 
      icon: BookOpen, 
      color: 'bg-green-500' 
    },
    { 
      title: 'Pending Approvals', 
      value: stats.pendingApprovals.toString(), 
      change: 'Requires attention', 
      icon: AlertCircle, 
      color: 'bg-orange-500' 
    },
    { 
      title: 'Weekly Classes', 
      value: stats.totalClasses.toString(), 
      change: `${stats.utilizationRate}% utilization`, 
      icon: Calendar, 
      color: 'bg-purple-500' 
    }
  ]

  const pendingSwapRequests = classSwapRequests.filter(req => req.status === 'pending')
  const recentSwapRequests = classSwapRequests.slice(0, 5)

  return (
    <div className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            HOD Dashboard - {hodDepartment?.dept_name || 'Department'}
          </h1>
          <p className="text-gray-600">
            Manage faculty, subjects, and approve requests for your department
          </p>
          <div className="flex flex-wrap gap-2 mt-2">
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              Course: {departmentCourses[0]?.course_name || 'N/A'}
            </Badge>
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              Faculty: {stats.totalFaculty} members
            </Badge>
            <Badge variant="secondary" className="bg-purple-100 text-purple-700">
              Subjects: {stats.activeSubjects} active
            </Badge>
          </div>
        </div>
        <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-2">
          <Button onClick={() => onNavigate('timetable')} variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            Manage Timetable
          </Button>
          <Button onClick={downloadDepartmentReport} className="bg-blue-600 hover:bg-blue-700">
            <Download className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {departmentStats.map((stat, index) => {
          const IconComponent = stat.icon
          return (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-2xl md:text-3xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-sm text-green-600 mt-1">{stat.change}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Approvals */}
        <Card className="lg:col-span-2 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 mr-2 text-orange-600" />
                Pending Class Swap Requests
              </div>
              <Badge variant="outline" className="bg-orange-50 text-orange-700">
                {pendingSwapRequests.length} pending
              </Badge>
            </CardTitle>
            <CardDescription>
              Review and approve class swap requests from faculty members
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingSwapRequests.length > 0 ? (
              pendingSwapRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="font-semibold text-gray-900">{request.facultyName}</h4>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                        {request.originalClass.subject}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Original: </span>
                        {request.originalClass.day} {request.originalClass.timeSlot}
                      </div>
                      <div>
                        <span className="font-medium">Requested: </span>
                        {request.requestedSwap.day} {request.requestedSwap.timeSlot}
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Reason: {request.requestedSwap.reason}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3 mr-1" />
                          Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Class Swap Request Details</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Faculty Member</Label>
                            <p className="font-medium">{request.facultyName}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Original Class</Label>
                              <p>{request.originalClass.subject}</p>
                              <p className="text-sm text-gray-600">
                                {request.originalClass.day} {request.originalClass.timeSlot}
                              </p>
                            </div>
                            <div>
                              <Label>Requested Slot</Label>
                              <p>{request.requestedSwap.day} {request.requestedSwap.timeSlot}</p>
                            </div>
                          </div>
                          <div>
                            <Label>Reason</Label>
                            <p className="text-sm">{request.requestedSwap.reason}</p>
                          </div>
                          <div>
                            <Label>Review Notes</Label>
                            <Input
                              value={swapReviewData.notes}
                              onChange={(e) => setSwapReviewData({...swapReviewData, notes: e.target.value})}
                              placeholder="Add review notes..."
                            />
                          </div>
                          <div className="flex space-x-2">
                            <Button 
                              onClick={() => handleSwapAction(request.id!, 'reject')}
                              variant="outline"
                              className="flex-1"
                            >
                              <X className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                            <Button 
                              onClick={() => handleSwapAction(request.id!, 'approve')}
                              className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Check className="h-12 w-12 mx-auto mb-3 text-green-500" />
                <p className="font-medium">No pending approvals</p>
                <p className="text-sm">All class swap requests have been reviewed</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Department management tasks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Dialog>
              <DialogTrigger asChild>
                <Button className="w-full justify-start bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Faculty Member
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Faculty Member</DialogTitle>
                  <DialogDescription>
                    Register a new faculty member in your department
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleFacultySubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="faculty-name">Full Name</Label>
                    <Input
                      id="faculty-name"
                      value={facultyFormData.name}
                      onChange={(e) => setFacultyFormData({...facultyFormData, name: e.target.value})}
                      placeholder="Enter faculty name"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="faculty-email">Email</Label>
                    <Input
                      id="faculty-email"
                      type="email"
                      value={facultyFormData.email}
                      onChange={(e) => setFacultyFormData({...facultyFormData, email: e.target.value})}
                      placeholder="Enter email address"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="specialization">Specialization</Label>
                    <Input
                      id="specialization"
                      value={facultyFormData.specialization}
                      onChange={(e) => setFacultyFormData({...facultyFormData, specialization: e.target.value})}
                      placeholder="e.g., Data Structures, AI"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="max-hours">Max Weekly Hours</Label>
                    <Input
                      id="max-hours"
                      type="number"
                      value={facultyFormData.maxHours}
                      onChange={(e) => setFacultyFormData({...facultyFormData, maxHours: e.target.value})}
                      placeholder="e.g., 18"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">Add Faculty</Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full justify-start">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Subject
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Subject</DialogTitle>
                  <DialogDescription>
                    Create a new subject for your department curriculum
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubjectSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="subject-name">Subject Name</Label>
                    <Input
                      id="subject-name"
                      value={subjectFormData.name}
                      onChange={(e) => setSubjectFormData({...subjectFormData, name: e.target.value})}
                      placeholder="Enter subject name"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="subject-code">Subject Code</Label>
                    <Input
                      id="subject-code"
                      value={subjectFormData.code}
                      onChange={(e) => setSubjectFormData({...subjectFormData, code: e.target.value})}
                      placeholder="e.g., CS301"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="subject-type">Type</Label>
                      <Select value={subjectFormData.type} onValueChange={(value) => setSubjectFormData({...subjectFormData, type: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="theory">Theory</SelectItem>
                          <SelectItem value="lab">Lab</SelectItem>
                          <SelectItem value="practical">Practical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="semester">Semester</Label>
                      <Select value={subjectFormData.semester} onValueChange={(value) => setSubjectFormData({...subjectFormData, semester: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select semester" />
                        </SelectTrigger>
                        <SelectContent>
                          {[1,2,3,4,5,6,7,8].map(sem => (
                            <SelectItem key={sem} value={sem.toString()}>Semester {sem}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="hours-per-week">Hours/Week</Label>
                      <Input
                        id="hours-per-week"
                        type="number"
                        value={subjectFormData.hoursPerWeek}
                        onChange={(e) => setSubjectFormData({...subjectFormData, hoursPerWeek: e.target.value})}
                        placeholder="e.g., 4"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="credits">Credits</Label>
                      <Input
                        id="credits"
                        type="number"
                        value={subjectFormData.credits}
                        onChange={(e) => setSubjectFormData({...subjectFormData, credits: e.target.value})}
                        placeholder="e.g., 3"
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full">Add Subject</Button>
                </form>
              </DialogContent>
            </Dialog>

            <Button variant="outline" className="w-full justify-start" onClick={() => onNavigate('timetable')}>
              <Calendar className="h-4 w-4 mr-2" />
              Manage Timetable
            </Button>

            <Button variant="outline" className="w-full justify-start" onClick={loadDashboardData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Data
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Department Management Tabs */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle>Department Management</CardTitle>
          <CardDescription>
            Manage faculty members, subjects, and recent activities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="faculty">Faculty Members</TabsTrigger>
              <TabsTrigger value="subjects">Subjects</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-6">
              {/* Recent Class Swap Requests */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Recycle className="h-5 w-5 mr-2" />
                  Recent Class Swap Requests
                </h3>
                <div className="space-y-3">
                  {recentSwapRequests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{request.facultyName}</span>
                          <Badge variant={
                            request.status === 'approved' ? 'default' :
                            request.status === 'rejected' ? 'destructive' : 'secondary'
                          }>
                            {request.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">
                          {request.originalClass.subject} → {request.requestedSwap.day} {request.requestedSwap.timeSlot}
                        </p>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(request.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Department Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Faculty Workload</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {facultyMembers.slice(0, 5).map((faculty) => (
                        <div key={faculty.uid} className="flex items-center justify-between">
                          <span className="text-sm">{faculty.displayName}</span>
                          <Badge variant="outline">
                            {faculty.teachingLoad?.currentHours || 0}h / {faculty.teachingLoad?.maxHoursPerWeek || 20}h
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Subject Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {[1,2,3,4,5,6,7,8].map(semester => {
                        const semSubjects = departmentSubjects.filter(s => s.semester === semester)
                        if (semSubjects.length === 0) return null
                        return (
                          <div key={semester} className="flex items-center justify-between text-sm">
                            <span>Semester {semester}</span>
                            <Badge variant="secondary">{semSubjects.length} subjects</Badge>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="faculty" className="space-y-4">
              <div className="space-y-4">
                {facultyMembers.map((faculty) => (
                  <div key={faculty.uid} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">{faculty.displayName}</h4>
                      <p className="text-sm text-gray-600 mb-2">{faculty.email}</p>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {faculty.specialization && (
                          <Badge variant="outline" className="text-xs">{faculty.specialization}</Badge>
                        )}
                        <Badge variant="secondary" className="text-xs">
                          {faculty.teachingLoad?.currentHours || 0}h / {faculty.teachingLoad?.maxHoursPerWeek || 20}h weekly
                        </Badge>
                      </div>
                      <div className="text-xs text-gray-500">
                        Employee ID: {faculty.employeeId || 'N/A'} | Office: {faculty.officeRoom || 'N/A'}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline">
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="subjects" className="space-y-4">
              <div className="space-y-4">
                {departmentSubjects.map((subject) => (
                  <div key={subject.subject_id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-gray-900">{subject.subject_name}</h4>
                        <Badge variant="outline" className="text-xs">{subject.subject_code}</Badge>
                      </div>
                      <div className="text-sm text-gray-600 space-x-4 mb-2">
                        <span>Type: {subject.subject_name.toLowerCase().includes('lab') ? 'Lab' : 'Theory'}</span>
                        <span>Credits: {subject.credits}</span>
                        <span>Semester: {subject.semester}</span>
                      </div>
                      <div className="text-xs text-blue-600">
                        Level: {subject.course_level} | Year: {subject.year}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline">
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}