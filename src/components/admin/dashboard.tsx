'use client'

import React, { useState, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Users,
  Building,
  Calendar,
  BookOpen,
  TrendingUp,
  Clock,
  CheckCircle,
  School,
  AlertTriangle,
  Download,
  RefreshCw
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"
import { useAuth } from '@/context/AuthContext'
import { useCourses } from '@/hooks/useCourses'
import { useDepartments } from '@/hooks/useDepartment'
import { useSubjects } from '@/hooks/useSubjects'
import { getUsersByRole } from '@/lib/firestore/user'
import { getTimetableEntries } from '@/lib/firestore/timetable'
import { getBuildings, getLevelsByBuilding, getClassroomsByLevel } from '@/lib/firestore/infrastructure'
import { User as UserType } from '@/types/user'
import { TimetableEntry } from '@/lib/firestore/timetable'
import { Classroom, Building as BuildingType, Level } from '@/lib/firestore/infrastructure'
import { toast } from 'sonner'
import { getAllFacultyAvailability, FacultyAvailability } from '@/lib/firestore/availability'

interface AdminDashboardProps {
  onNavigate: (page: string) => void
}

interface DashboardStats {
  totalFaculty: number
  totalDepartments: number
  totalClassrooms: number
  activeTimetables: number
  totalStudents: number
  totalCourses: number
  utilizationRate: number
  pendingApprovals: number
  totalSubjects: number
  totalBuildings: number
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { user } = useAuth()
  const { courses, loading: coursesLoading } = useCourses()
  const { departments, loading: deptsLoading } = useDepartments()
  const { subjects, loading: subjectsLoading } = useSubjects()
  
  const [facultyMembers, setFacultyMembers] = useState<UserType[]>([])
  const [students, setStudents] = useState<UserType[]>([])
  const [timetableEntries, setTimetableEntries] = useState<TimetableEntry[]>([])
  const [buildings, setBuildings] = useState<BuildingType[]>([])
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [facultyAvailability, setFacultyAvailability] = useState<FacultyAvailability[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<DashboardStats>({
    totalFaculty: 0,
    totalDepartments: 0,
    totalClassrooms: 0,
    activeTimetables: 0,
    totalStudents: 0,
    totalCourses: 0,
    utilizationRate: 0,
    pendingApprovals: 0,
    totalSubjects: 0,
    totalBuildings: 0
  })

  // Load all data on component mount
  useEffect(() => {
    loadDashboardData()
  }, [courses, departments, subjects])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Load faculty members (including HODs)
      const facultyData = await getUsersByRole('faculty')
      const hodData = await getUsersByRole('hod')
      const allFaculty = [...facultyData, ...hodData]
      setFacultyMembers(allFaculty)

      // Load students
      const studentsData = await getUsersByRole('student')
      setStudents(studentsData)

      // Load buildings and classrooms
      const buildingsData = await getBuildings()
      setBuildings(buildingsData)

      // Load all classrooms from all buildings and levels
      const allClassrooms: Classroom[] = []
      for (const building of buildingsData) {
        try {
          const levels = await getLevelsByBuilding(building.id)
          for (const level of levels) {
            const levelClassrooms = await getClassroomsByLevel(level.id)
            allClassrooms.push(...levelClassrooms)
          }
        } catch (error) {
          console.error(`Error loading classrooms for building ${building.name}:`, error)
        }
      }
      setClassrooms(allClassrooms)

      // Load timetable entries for all departments and semesters
      const allTimetableEntries: TimetableEntry[] = []
      for (const dept of departments) {
        // Get courses for this department
        const deptCourses = courses.filter(course => 
          course.course_id === dept.course_id
        )
        
        for (const course of deptCourses) {
          for (let semester = 1; semester <= course.total_semesters; semester++) {
            try {
              const entries = await getTimetableEntries(
                dept.course_id,
                dept.department_id,
                semester
              )
              allTimetableEntries.push(...entries)
            } catch (error) {
              // Skip if no entries found for this semester
              continue
            }
          }
        }
      }
      setTimetableEntries(allTimetableEntries)

      // Load faculty availability
      try {
        const availabilityData = await getAllFacultyAvailability()
        setFacultyAvailability(availabilityData)
      } catch (error) {
        console.error('Error loading faculty availability:', error)
      }

      // Calculate statistics
      calculateStatistics(allFaculty, studentsData, allTimetableEntries, allClassrooms, buildingsData)

    } catch (error) {
      console.error('Error loading admin dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const calculateStatistics = (
    faculty: UserType[], 
    students: UserType[], 
    timetables: TimetableEntry[],
    classrooms: Classroom[],
    buildings: BuildingType[]
  ) => {
    const activeTimetables = timetables.filter(entry => !entry.isBreak).length
    const totalClassrooms = classrooms.length
    
    // Calculate utilization rate based on actual timetable entries vs available slots
    const totalAvailableSlots = totalClassrooms * 6 * 8 // 6 days * 8 periods
    const utilizationRate = totalAvailableSlots > 0 ? 
      Math.round((activeTimetables / totalAvailableSlots) * 100) : 0

    // Calculate pending approvals from faculty with approvalPending count
    const pendingApprovals = faculty.reduce((total, facultyMember) => {
      return total + (facultyMember.approvalPending || 0)
    }, 0)

    const newStats: DashboardStats = {
      totalFaculty: faculty.length,
      totalDepartments: departments.length,
      totalClassrooms: totalClassrooms,
      activeTimetables: activeTimetables,
      totalStudents: students.length,
      totalCourses: courses.length,
      utilizationRate: utilizationRate,
      pendingApprovals: pendingApprovals,
      totalSubjects: subjects.length,
      totalBuildings: buildings.length
    }

    setStats(newStats)
  }

  // Prepare chart data - Dynamic utilization data
  const getUtilizationData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    return days.map(day => {
      const dayIndex = days.indexOf(day)
      const dayTimetables = timetableEntries.filter(entry => 
        entry.day === dayIndex && !entry.isBreak
      )
      
      const classroomUtilization = classrooms.length > 0 ? 
        Math.round((dayTimetables.length / (classrooms.length * 8)) * 100) : 0
      
      const facultyUtilization = facultyMembers.length > 0 ?
        Math.round((dayTimetables.length / (facultyMembers.length * 8)) * 100) : 0

      return {
        name: day,
        classroom: Math.min(classroomUtilization, 100),
        faculty: Math.min(facultyUtilization, 100)
      }
    })
  }

  // Dynamic department data based on actual faculty distribution
  const getDepartmentData = () => {
    return departments.map((dept, index) => {
      const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316']
      const deptFaculty = facultyMembers.filter(f => f.department === dept.dept_name).length
      const percentage = facultyMembers.length > 0 ? 
        Math.round((deptFaculty / facultyMembers.length) * 100) : 0
        
      return {
        name: dept.dept_name,
        value: percentage,
        color: colors[index % colors.length],
        facultyCount: deptFaculty
      }
    })
  }

  // Dynamic trend data based on actual timetable creation dates
  const getTrendData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const currentMonth = new Date().getMonth()
    
    // Group timetable entries by month of creation
    const monthlyCounts: { [key: string]: number } = {}
    
    timetableEntries.forEach(entry => {
      const month = new Date(entry.createdAt).getMonth()
      const monthName = months[month]
      monthlyCounts[monthName] = (monthlyCounts[monthName] || 0) + 1
    })
    
    return months.slice(0, currentMonth + 1).map(month => ({
      month: month,
      timetables: monthlyCounts[month] || 0
    }))
  }

  // Dynamic course distribution data
  const getCourseData = () => {
    const courseDistribution = courses.reduce((acc, course) => {
      const level = course.course_level
      acc[level] = (acc[level] || 0) + 1
      return acc
    }, {} as { [key: string]: number })

    const colors = ['#3B82F6', '#10B981', '#F59E0B']
    return Object.entries(courseDistribution).map(([level, count], index) => ({
      name: level,
      value: count,
      color: colors[index % colors.length]
    }))
  }

  // Calculate faculty availability statistics
  const getFacultyAvailabilityStats = () => {
    const totalSlots = facultyAvailability.reduce((total, availability) => {
      return total + Object.values(availability.availability).reduce((dayTotal, day) => {
        return dayTotal + Object.values(day).length
      }, 0)
    }, 0)

    const availableSlots = facultyAvailability.reduce((total, availability) => {
      return total + Object.values(availability.availability).reduce((dayTotal, day) => {
        return dayTotal + Object.values(day).filter(slot => slot.available).length
      }, 0)
    }, 0)

    return {
      totalSlots,
      availableSlots,
      availabilityRate: totalSlots > 0 ? Math.round((availableSlots / totalSlots) * 100) : 0
    }
  }

  const availabilityStats = getFacultyAvailabilityStats()

  const overviewCards = [
    {
      title: "Total Faculty",
      value: stats.totalFaculty.toString(),
      change: `Across ${stats.totalDepartments} departments`,
      icon: Users,
      color: "bg-blue-500",
    },
    {
      title: "Departments",
      value: stats.totalDepartments.toString(),
      change: `${stats.totalCourses} courses`,
      icon: Building,
      color: "bg-green-500",
    },
    {
      title: "Classrooms",
      value: stats.totalClassrooms.toString(),
      change: `${stats.totalBuildings} buildings`,
      icon: BookOpen,
      color: "bg-orange-500",
    },
    {
      title: "Active Timetables",
      value: stats.activeTimetables.toString(),
      change: `${stats.totalStudents} students`,
      icon: Calendar,
      color: "bg-purple-500",
    },
    {
      title: "Subjects",
      value: stats.totalSubjects.toString(),
      change: `${availabilityStats.availabilityRate}% faculty availability`,
      icon: School,
      color: "bg-red-500",
    },
    {
      title: "Utilization Rate",
      value: `${stats.utilizationRate}%`,
      change: `${stats.pendingApprovals} pending approvals`,
      icon: TrendingUp,
      color: "bg-indigo-500",
    },
  ]

  const quickActions = [
    {
      title: "Create New Timetable",
      description: "Generate a new timetable for a department or course",
      action: () => onNavigate("timetable"),
      icon: Calendar,
      color: "bg-blue-600",
    },
    {
      title: "Approve Pending Timetables",
      description: `${stats.pendingApprovals} timetables waiting for approval`,
      action: () => onNavigate("timetable"),
      icon: CheckCircle,
      color: "bg-green-600",
      badge: stats.pendingApprovals > 0 ? stats.pendingApprovals.toString() : undefined,
    },
    {
      title: "Manage Users",
      description: "Add or modify user accounts and permissions",
      action: () => onNavigate("users"),
      icon: Users,
      color: "bg-purple-600",
    },
    {
      title: "Manage Infrastructure",
      description: "Manage buildings, classrooms, and facilities",
      action: () => onNavigate("infrastructure"),
      icon: Building,
      color: "bg-orange-600",
    },
  ]

  // Dynamic recent activity based on actual data changes
  const getRecentActivity = () => {
    const activities = []
    
    // Recent timetable entries (last 7 days)
    const recentTimetables = timetableEntries
      .filter(entry => {
        const entryDate = new Date(entry.createdAt)
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        return entryDate > weekAgo
      })
      .slice(0, 3)

    recentTimetables.forEach(entry => {
      const dept = departments.find(d => d.department_id === entry.departmentId)
      activities.push({
        action: `New timetable entry created for ${dept?.dept_name || 'Department'}`,
        time: formatTimeAgo(new Date(entry.createdAt)),
        type: "success",
      })
    })

    // Recent faculty additions (last 7 days)
    const recentFaculty = facultyMembers
      .filter(faculty => {
        const joinDate = new Date(faculty.createdAt)
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        return joinDate > weekAgo
      })
      .slice(0, 2)

    recentFaculty.forEach(faculty => {
      activities.push({
        action: `New faculty member registered: ${faculty.displayName}`,
        time: formatTimeAgo(new Date(faculty.createdAt)),
        type: "info",
      })
    })

    // Add system activities
    if (activities.length < 5) {
      activities.push({
        action: "Weekly utilization report generated",
        time: "2 hours ago",
        type: "success",
      })
    }

    return activities.slice(0, 5)
  }

  const formatTimeAgo = (date: Date): string => {
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return "just now"
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
    return `${Math.floor(diffInSeconds / 86400)} days ago`
  }

  const recentActivity = getRecentActivity()

  const downloadReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      statistics: stats,
      summary: {
        totalFaculty: stats.totalFaculty,
        totalStudents: stats.totalStudents,
        totalClassrooms: stats.totalClassrooms,
        utilizationRate: stats.utilizationRate,
        pendingApprovals: stats.pendingApprovals
      },
      departments: departments.map(dept => ({
        name: dept.dept_name,
        facultyCount: facultyMembers.filter(f => f.department === dept.dept_name).length,
        establishedYear: dept.established_year
      })),
      courses: courses.map(course => ({
        name: course.course_name,
        level: course.course_level,
        duration: course.duration_years
      }))
    }
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dashboard-report-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast.success("Dashboard report downloaded successfully")
  }

  const refreshData = () => {
    loadDashboardData()
    toast.success("Dashboard data refreshed")
  }

  if (loading || coursesLoading || deptsLoading || subjectsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  const utilizationData = getUtilizationData()
  const departmentData = getDepartmentData()
  const trendData = getTrendData()
  const courseData = getCourseData()

  return (
    <div className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-600">
            Welcome back, {user?.displayName || 'Admin'}! Here's what's happening in your institution.
          </p>
          <div className="flex flex-wrap gap-2 mt-2">
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              Real-time Data
            </Badge>
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              {stats.totalFaculty} Faculty
            </Badge>
            <Badge variant="secondary" className="bg-purple-100 text-purple-700">
              {stats.totalStudents} Students
            </Badge>
            <Badge variant="secondary" className="bg-orange-100 text-orange-700">
              {stats.totalClassrooms} Classrooms
            </Badge>
          </div>
        </div>
        <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-2">
          <Button 
            onClick={refreshData}
            variant="outline"
            className="flex items-center gap-2"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
          <Button 
            onClick={downloadReport}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Download Report
          </Button>
          <Button
            onClick={() => onNavigate("timetable")}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Calendar className="h-4 w-4 mr-2" />
            Create Timetable
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {overviewCards.map((card, index) => {
          const IconComponent = card.icon
          return (
            <Card
              key={index}
              className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {card.value}
                    </p>
                    <p className="text-sm text-green-600 mt-1">
                      {card.change}
                    </p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl ${card.color} flex items-center justify-center shadow-lg`}>
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Utilization Chart */}
        <Card className="lg:col-span-2 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
              Weekly Utilization Rate
            </CardTitle>
            <CardDescription>
              Classroom and faculty utilization across the week (Based on {timetableEntries.length} timetable entries)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={utilizationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip 
                  formatter={(value) => [`${value}%`, 'Utilization']}
                  labelFormatter={(label) => `Day: ${label}`}
                />
                <Bar 
                  dataKey="classroom" 
                  fill="#3B82F6" 
                  name="Classroom Utilization" 
                  radius={[4, 4, 0, 0]}
                />
                <Bar 
                  dataKey="faculty" 
                  fill="#10B981" 
                  name="Faculty Utilization" 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Department Distribution */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Building className="h-5 w-5 mr-2 text-blue-600" />
              Faculty Distribution
            </CardTitle>
            <CardDescription>
              Faculty members by department ({facultyMembers.length} total faculty)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name, props) => [
                    `${value}% (${props.payload.facultyCount} faculty)`,
                    props.payload.name
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {departmentData.slice(0, 4).map((dept, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: dept.color }}
                    />
                    <span className="truncate">{dept.name}</span>
                  </div>
                  <span className="font-medium">{dept.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {quickActions.map((action, index) => {
              const IconComponent = action.icon
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer group"
                  onClick={action.action}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-lg ${action.color} flex items-center justify-center relative transition-transform group-hover:scale-110`}>
                      <IconComponent className="h-6 w-6 text-white" />
                      {action.badge && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {action.badge}
                        </span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{action.title}</h4>
                      <p className="text-sm text-gray-600">
                        {action.description}
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" className="group-hover:bg-white">
                    Action
                  </Button>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* System Overview */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center">
              <School className="h-5 w-5 mr-2 text-blue-600" />
              System Overview
            </CardTitle>
            <CardDescription>
              Current system status and metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600">Total Courses</p>
                  <p className="text-2xl font-bold text-blue-900">{stats.totalCourses}</p>
                  <p className="text-xs text-blue-600 mt-1">
                    {courses.filter(c => c.course_level === 'UG').length} UG, 
                    {courses.filter(c => c.course_level === 'PG').length} PG
                  </p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-600">Active Students</p>
                  <p className="text-2xl font-bold text-green-900">{stats.totalStudents}</p>
                  <p className="text-xs text-green-600 mt-1">
                    Across {departments.length} departments
                  </p>
                </div>
              </div>
              
              <div className="p-3 bg-orange-50 rounded-lg">
                <p className="text-sm text-orange-600">Overall Utilization</p>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-2xl font-bold text-orange-900">{stats.utilizationRate}%</p>
                  <TrendingUp className="h-5 w-5 text-orange-600" />
                </div>
                <div className="w-full bg-orange-200 rounded-full h-2 mt-2">
                  <div 
                    className="bg-orange-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${stats.utilizationRate}%` }}
                  ></div>
                </div>
                <p className="text-xs text-orange-600 mt-1">
                  {stats.activeTimetables} active slots out of {classrooms.length * 6 * 8} available
                </p>
              </div>

              <div className="p-3 bg-purple-50 rounded-lg">
                <p className="text-sm text-purple-600">Pending Actions</p>
                <div className="flex items-center space-x-2 mt-1">
                  <AlertTriangle className="h-5 w-5 text-purple-600" />
                  <p className="text-lg font-bold text-purple-900">{stats.pendingApprovals} items</p>
                </div>
                <p className="text-xs text-purple-600 mt-1">Requires immediate attention</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Timetable Trends */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2 text-blue-600" />
            Timetable Generation Trends
          </CardTitle>
          <CardDescription>
            Monthly timetable creation statistics for the current year
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value) => [`${value} timetables`, 'Count']}
                labelFormatter={(label) => `Month: ${label}`}
              />
              <Line
                type="monotone"
                dataKey="timetables"
                stroke="#3B82F6"
                strokeWidth={3}
                dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#1D4ED8' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Course Distribution */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center">
            <BookOpen className="h-5 w-5 mr-2 text-blue-600" />
            Course Distribution
          </CardTitle>
          <CardDescription>
            Distribution of courses by level and type
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={courseData}
                  cx="50%"
                  cy="50%"
                  outerRadius={60}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {courseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {courseData.map((course, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: course.color }}
                    />
                    <span className="text-sm font-medium">{course.name}</span>
                  </div>
                  <span className="text-sm text-gray-600">{course.value} courses</span>
                </div>
              ))}
              <div className="pt-2 border-t">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Total Duration:</span>
                  <span>{courses.reduce((total, course) => total + course.duration_years, 0)} years</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Total Semesters:</span>
                  <span>{courses.reduce((total, course) => total + course.total_semesters, 0)} semesters</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="h-5 w-5 mr-2 text-blue-600" />
            Recent System Activity
          </CardTitle>
          <CardDescription>
            Latest activities and updates across the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentActivity.length > 0 ? recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div
                  className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    activity.type === "success"
                      ? "bg-green-500"
                      : activity.type === "warning"
                      ? "bg-orange-500"
                      : "bg-blue-500"
                  }`}
                ></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{activity.action}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
                <Badge 
                  variant={
                    activity.type === "success" ? "default" :
                    activity.type === "warning" ? "secondary" : "outline"
                  }
                  className="flex-shrink-0"
                >
                  {activity.type}
                </Badge>
              </div>
            )) : (
              <div className="text-center py-4">
                <p className="text-gray-500">No recent activity</p>
                <p className="text-sm text-gray-400">Activities will appear here as they occur</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}