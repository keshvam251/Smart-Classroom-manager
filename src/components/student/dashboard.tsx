'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar, Download, BookOpen, Clock, MapPin, User, Bell, FileText, School, Building2, Users, Award, GraduationCap, BookMarked, BarChart3, Eye } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { useAuth } from '@/context/AuthContext'
import { useCourses } from '@/hooks/useCourses'
import { useDepartments } from '@/hooks/useDepartment'
import { useSubjects } from '@/hooks/useSubjects'
import { getTimetableEntries } from '@/lib/firestore/timetable'
import { getUsersByRole } from '@/lib/firestore/user'
import { getClassroomById, getBuildings, getLevelsByBuilding, getClassroomsByLevel } from '@/lib/firestore/infrastructure'
import { TimetableEntry } from '@/lib/firestore/timetable'
import { User as UserType } from '@/types/user'
import { toast } from 'sonner'
import { Classroom, Building, Level } from '@/lib/firestore/infrastructure'

interface StudentDashboardProps {
  onNavigate: (page: string) => void
}

export function StudentDashboard({ onNavigate }: StudentDashboardProps) {
  const { user } = useAuth()
  const { courses, loading: coursesLoading } = useCourses()
  const { departments, loading: deptsLoading } = useDepartments()
  const { subjects, loading: subjectsLoading } = useSubjects()
  
  const [timetableEntries, setTimetableEntries] = useState<TimetableEntry[]>([])
  const [facultyMembers, setFacultyMembers] = useState<UserType[]>([])
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [buildings, setBuildings] = useState<Building[]>([])
  const [levels, setLevels] = useState<Level[]>([])
  const [loading, setLoading] = useState(true)

  // Get student's course and department details
  const studentCourse = courses.find(c => c.course_name === user?.course)
  const studentDepartment = departments.find(d => d.dept_name === user?.department)
  const studentSubjects = subjects.filter(subj => 
    subj.department_ids.includes(studentDepartment?.department_id || 0) && 
    subj.semester === (user?.currentSemester || 1)
  )

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  // Load all necessary data
  useEffect(() => {
    if (user && studentCourse && studentDepartment) {
      loadDashboardData()
    }
  }, [user, studentCourse, studentDepartment])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Load timetable entries
      const entries = await getTimetableEntries(
        studentCourse!.course_id,
        studentDepartment!.department_id,
        user!.currentSemester || 1
      )
      setTimetableEntries(entries)

      // Load faculty members
      const faculty = await getUsersByRole('faculty')
      const hods = await getUsersByRole('hod')
      setFacultyMembers([...faculty, ...hods])

      // Load buildings and classrooms
      const buildingsData = await getBuildings()
      setBuildings(buildingsData)

      // Load all classrooms from all buildings
      const allClassrooms: Classroom[] = []
      for (const building of buildingsData) {
        const levelsData = await getLevelsByBuilding(building.id)
        for (const level of levelsData) {
          const classroomsData = await getClassroomsByLevel(level.id)
          allClassrooms.push(...classroomsData)
        }
      }
      setClassrooms(allClassrooms)

    } catch (error) {
      console.error('Error loading dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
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
    const totalSubjects = studentSubjects.length
    const weeklyHours = totalClasses * 1
    const attendance = user?.attendence || 92
    const completedCredits = studentSubjects.reduce((sum, subject) => sum + subject.credits, 0)
    const totalCredits = studentSubjects.length * 4 // Assuming 4 credits per subject on average

    return {
      totalClasses,
      totalSubjects,
      weeklyHours,
      attendance,
      completedCredits,
      totalCredits,
      progress: Math.round((completedCredits / totalCredits) * 100)
    }
  }

  const stats = calculateStats()

  // Get today's classes
  const getTodaysClasses = () => {
    const today = new Date().getDay()
    const dayIndex = today === 0 ? 6 : today - 1
    
    return timetableEntries
      .filter(entry => entry.day === dayIndex)
      .map(entry => {
        const subject = studentSubjects.find(s => s.subject_id === entry.subjectId)
        const faculty = facultyMembers.find(f => f.uid === entry.teacherId)
        const classroomDetails = getClassroomDetails(entry.classroomId)

        return {
          day: days[entry.day],
          time: `${entry.startTime}-${entry.endTime}`,
          subject: subject?.subject_name || 'Unknown Subject',
          faculty: faculty?.displayName || faculty?.email || 'Unknown Faculty',
          room: classroomDetails?.displayName || 'Unknown Room',
          building: classroomDetails?.buildingName || 'Unknown Building',
          type: subject?.subject_name?.toLowerCase().includes('lab') ? 'Lab' : 'Theory',
          isBreak: entry.isBreak,
          breakTitle: entry.breakTitle,
          subjectCode: subject?.subject_code
        }
      })
      .sort((a, b) => a.time.localeCompare(b.time))
  }

  // Get weekly schedule
  const getWeeklySchedule = () => {
    const schedule: any[] = []
    
    days.forEach((day, dayIndex) => {
      const dayEntries = timetableEntries
        .filter(entry => entry.day === dayIndex)
        .map(entry => {
          const subject = studentSubjects.find(s => s.subject_id === entry.subjectId)
          const faculty = facultyMembers.find(f => f.uid === entry.teacherId)
          const classroomDetails = getClassroomDetails(entry.classroomId)

          return {
            day,
            time: `${entry.startTime}-${entry.endTime}`,
            subject: subject?.subject_name || 'Unknown Subject',
            faculty: faculty?.displayName || faculty?.email || 'Unknown Faculty',
            room: classroomDetails?.displayName || 'Unknown Room',
            building: classroomDetails?.buildingName || 'Unknown Building',
            type: subject?.subject_name?.toLowerCase().includes('lab') ? 'Lab' : 'Theory',
            isBreak: entry.isBreak,
            breakTitle: entry.breakTitle,
            subjectCode: subject?.subject_code
          }
        })
        .sort((a, b) => a.time.localeCompare(b.time))

      schedule.push(...dayEntries)
    })

    return schedule
  }

  // Sample announcements
  const announcements = [
    { 
      id: 1, 
      title: 'Timetable Updated', 
      message: 'New timetable has been published for your semester', 
      time: '2 hours ago', 
      type: 'info',
      priority: 'high'
    },
    { 
      id: 2, 
      title: 'Room Change', 
      message: `${studentSubjects[0]?.subject_name || 'Machine Learning'} class moved to different room`, 
      time: '5 hours ago', 
      type: 'warning',
      priority: 'medium'
    },
    { 
      id: 3, 
      title: 'Exam Schedule', 
      message: 'Mid-semester exam schedule will be released next week', 
      time: '1 day ago', 
      type: 'info',
      priority: 'high'
    }
  ]

  const studentStats = [
    { 
      title: 'Weekly Classes', 
      value: stats.totalClasses.toString(), 
      change: `${Math.round(stats.totalClasses / 6)} per day`, 
      icon: BookOpen, 
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-500'
    },
    { 
      title: 'Total Subjects', 
      value: stats.totalSubjects.toString(), 
      change: `${studentCourse?.course_level || 'UG'} Program`, 
      icon: GraduationCap, 
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-500'
    },
    { 
      title: 'Study Hours', 
      value: `${stats.weeklyHours}h`, 
      change: 'Theory + Lab hours', 
      icon: Clock, 
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-500'
    },
    { 
      title: 'Attendance', 
      value: `${stats.attendance}%`, 
      change: 'Current semester', 
      icon: Award, 
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-500'
    }
  ]

  const getScheduleForDay = (day: string) => {
    return getWeeklySchedule().filter(item => item.day.toLowerCase() === day.toLowerCase())
  }

  const downloadTimetable = (format: 'pdf' | 'excel') => {
    toast.info(`Downloading timetable as ${format.toUpperCase()}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-white rounded-lg shadow-sm border">
              <GraduationCap className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
                Student Dashboard
              </h1>
              <p className="text-gray-600 mt-1">Welcome back, {user?.displayName || user?.email}!</p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Badge variant="secondary" className="flex items-center gap-1">
              <School className="h-3 w-3" />
              {studentCourse?.course_name || 'No Course'}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Building2 className="h-3 w-3" />
              {studentDepartment?.dept_name || 'No Department'}
            </Badge>
            <Badge variant="outline">Semester: {user?.currentSemester || 'N/A'}</Badge>
            <Badge variant="outline">Section: {user?.section || 'N/A'}</Badge>
            <Badge variant="outline">Roll: {user?.rollNumber || 'N/A'}</Badge>
          </div>
        </div>
        
        <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-2">
          <Button 
            onClick={() => onNavigate('timetable')} 
            variant="outline"
            className="bg-white/80 backdrop-blur-sm border-gray-200 hover:bg-white"
          >
            <Calendar className="h-4 w-4 mr-2" />
            Full Timetable
          </Button>
          <div className="flex gap-2">
            <Button 
              onClick={() => downloadTimetable('pdf')} 
              variant="outline" 
              size="sm"
              className="bg-white/80 backdrop-blur-sm border-gray-200"
            >
              <Download className="h-4 w-4 mr-1" />
              PDF
            </Button>
            <Button 
              onClick={() => downloadTimetable('excel')} 
              variant="outline" 
              size="sm"
              className="bg-white/80 backdrop-blur-sm border-gray-200"
            >
              <FileText className="h-4 w-4 mr-1" />
              Excel
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards with Modern Design */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {studentStats.map((stat, index) => {
          const IconComponent = stat.icon
          return (
            <Card key={index} className="border-0 shadow-lg bg-gradient-to-br from-white to-gray-50/50 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-2 font-medium">{stat.title}</p>
                    <p className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
                    <p className="text-xs text-gray-500">{stat.change}</p>
                  </div>
                  <div className={`p-3 rounded-full bg-gradient-to-r ${stat.color} shadow-lg`}>
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Progress Card */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Academic Progress
              </CardTitle>
              <CardDescription>Your semester progress overview</CardDescription>
            </div>
            <Badge variant="secondary">{stats.progress}% Complete</Badge>
          </div>
          <Progress value={stats.progress} className="h-2 mb-2" />
          <div className="flex justify-between text-xs text-gray-600">
            <span>{stats.completedCredits} credits completed</span>
            <span>{stats.totalCredits} total credits</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Classes */}
        <Card className="lg:col-span-2 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center text-lg">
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
          </CardHeader>
          <CardContent className="space-y-3">
            {getTodaysClasses().length > 0 ? (
              getTodaysClasses().map((schedule, index) => (
                <div 
                  key={index} 
                  className={`p-4 rounded-xl border transition-all duration-200 hover:shadow-md ${
                    schedule.isBreak 
                      ? 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200' 
                      : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-semibold text-gray-900">
                          {schedule.isBreak ? schedule.breakTitle : schedule.subject}
                        </h4>
                        {!schedule.isBreak && (
                          <Badge 
                            variant={schedule.type === 'Lab' ? 'secondary' : 'default'} 
                            className="text-xs"
                          >
                            {schedule.type}
                          </Badge>
                        )}
                      </div>
                      
                      {!schedule.isBreak && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <Clock className="h-4 w-4 text-blue-500" />
                              <span className="font-medium">{schedule.time}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4 text-green-500" />
                              <span>{schedule.room} • {schedule.building}</span>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <User className="h-4 w-4 text-purple-500" />
                              <span className="truncate">{schedule.faculty}</span>
                            </div>
                            {schedule.subjectCode && (
                              <div className="flex items-center space-x-2">
                                <BookMarked className="h-4 w-4 text-orange-500" />
                                <span>{schedule.subjectCode}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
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

        {/* Announcements & Quick Actions */}
        <div className="space-y-6">
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center text-lg">
                <Bell className="h-5 w-5 mr-2 text-blue-600" />
                Announcements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {announcements.map((announcement) => (
                <div 
                  key={announcement.id} 
                  className="p-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-900">{announcement.title}</h4>
                    <Badge 
                      variant={
                        announcement.priority === 'high' ? 'destructive' :
                        announcement.priority === 'medium' ? 'default' : 'secondary'
                      } 
                      className="text-xs"
                    >
                      {announcement.priority}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">{announcement.message}</p>
                  <p className="text-xs text-gray-500">{announcement.time}</p>
                </div>
              ))}
              <Button variant="outline" className="w-full text-sm border-gray-200">
                View All Announcements
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-0 shadow-lg bg-gradient-to-r from-green-50 to-emerald-50">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center text-lg">
                <Eye className="h-5 w-5 mr-2 text-green-600" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start bg-white/50">
                <BookOpen className="h-4 w-4 mr-2" />
                View Study Materials
              </Button>
              <Button variant="outline" className="w-full justify-start bg-white/50">
                <FileText className="h-4 w-4 mr-2" />
                Download Syllabus
              </Button>
              <Button variant="outline" className="w-full justify-start bg-white/50">
                <Users className="h-4 w-4 mr-2" />
                Faculty Contacts
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Weekly Schedule */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <Calendar className="h-5 w-5 mr-2 text-blue-600" />
            Weekly Schedule
          </CardTitle>
          <CardDescription>Your complete class schedule for the week</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={days[0].toLowerCase()} className="w-full">
            <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 bg-gray-100/50 p-1 rounded-lg">
              {days.map(day => (
                <TabsTrigger 
                  key={day} 
                  value={day.toLowerCase()}
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md"
                >
                  {day.substring(0, 3)}
                </TabsTrigger>
              ))}
            </TabsList>
            
            {days.map(day => (
              <TabsContent key={day} value={day.toLowerCase()} className="space-y-3 mt-4">
                {getScheduleForDay(day).length > 0 ? (
                  getScheduleForDay(day).map((schedule, index) => (
                    <div 
                      key={index} 
                      className={`p-4 rounded-xl border transition-all duration-200 hover:shadow-md ${
                        schedule.isBreak 
                          ? 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200' 
                          : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-semibold text-gray-900 text-sm">
                              {schedule.isBreak ? schedule.breakTitle : schedule.subject}
                            </h4>
                            {!schedule.isBreak && (
                              <Badge variant={schedule.type === 'Lab' ? 'secondary' : 'default'} className="text-xs">
                                {schedule.type}
                              </Badge>
                            )}
                          </div>
                          {!schedule.isBreak && (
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
                                <User className="h-3 w-3" />
                                <span className="truncate">{schedule.faculty}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No classes on {day}</p>
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Subject Information */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <BookOpen className="h-5 w-5 mr-2 text-blue-600" />
            Current Semester Subjects
          </CardTitle>
          <CardDescription>
            All subjects for {user?.currentSemester || 'current'} semester • Total Credits: {
              studentSubjects.reduce((sum, subject) => sum + subject.credits, 0)
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {studentSubjects.map((subject) => (
              <div 
                key={subject.subject_id} 
                className="p-4 rounded-xl bg-gradient-to-br from-white to-gray-50 border border-gray-200 hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-900 line-clamp-2">{subject.subject_name}</h4>
                  <Badge variant="outline" className="text-xs bg-blue-50">{subject.subject_code}</Badge>
                </div>
                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex justify-between items-center">
                    <span>Credits:</span>
                    <Badge variant="secondary" className="text-xs">{subject.credits}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Semester:</span>
                    <span className="font-medium">{subject.semester}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Level:</span>
                    <span className="font-medium">{subject.course_level}</span>
                  </div>
                </div>
              </div>
            ))}
            {studentSubjects.length === 0 && (
              <div className="col-span-full text-center py-8 text-gray-500">
                <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No subjects found for current semester</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Course and Department Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <School className="h-5 w-5 mr-2 text-blue-600" />
              Course Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            {studentCourse ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Course Name</p>
                    <p className="text-sm font-medium text-gray-900">{studentCourse.course_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Level</p>
                    <p className="text-sm font-medium text-gray-900">{studentCourse.course_level}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="text-sm font-medium text-gray-900">{studentCourse.duration_years} years</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Semesters</p>
                    <p className="text-sm font-medium text-gray-900">{studentCourse.total_semesters}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">University</p>
                  <p className="text-sm font-medium text-gray-900">{studentCourse.affiliated_university}</p>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-4">
                No course information available
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <Building2 className="h-5 w-5 mr-2 text-green-600" />
              Department Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            {studentDepartment ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Department</p>
                    <p className="text-sm font-medium text-gray-900">{studentDepartment.dept_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Faculty</p>
                    <p className="text-sm font-medium text-gray-900">{studentDepartment.faculty_count}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Established</p>
                    <p className="text-sm font-medium text-gray-900">{studentDepartment.established_year}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="text-sm font-medium text-gray-900">{studentDepartment.building_location}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Contact</p>
                  <p className="text-sm font-medium text-gray-900">{studentDepartment.contact_email}</p>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-4">
                No department information available
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}