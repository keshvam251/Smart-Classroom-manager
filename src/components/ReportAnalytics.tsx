'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Area, AreaChart } from 'recharts'
import { TrendingUp, Download, Calendar, Users, Building, Clock, BookOpen, Target, Filter, FileText } from 'lucide-react'

interface ReportsAnalyticsProps {
  userRole: string | null
  onNavigate: (page: string) => void
}

export function ReportsAnalytics({ userRole, onNavigate }: ReportsAnalyticsProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('current-semester')
  const [selectedDepartment, setSelectedDepartment] = useState('all')
  const [reportType, setReportType] = useState('overview')

  // Sample data for different charts
  const facultyWorkloadData = [
    { name: 'Dr. Rajesh Kumar', hours: 18, maxHours: 20, efficiency: 90 },
    { name: 'Prof. Sunita Sharma', hours: 16, maxHours: 18, efficiency: 89 },
    { name: 'Dr. Amit Singh', hours: 19, maxHours: 20, efficiency: 95 },
    { name: 'Ms. Priya Verma', hours: 15,极市Hours: 18, efficiency: 83 },
    { name: 'Dr. Vijay Patel', hours: 17, maxHours: 20, efficiency: 85 },
    { name: 'Prof. Neha Gupta', hours: 14, maxHours: 18, efficiency: 78 }
  ]

  const classroomUtilizationData = [
    { room: 'Room 201', utilization: 85, capacity: 60, totalClasses: 25 },
    { room: 'Room 202', utilization: 78, capacity: 50, totalClasses: 23 },
    { room: 'Room 203', utilization: 92, capacity: 55, totalClasses: 28 },
    { room: 'Room 204', utilization: 68, capacity: 45, totalClasses: 20 },
    { room: 'Room 205', utilization: 88, capacity: 60, totalClasses: 26 },
    { room: 'Lab 1', utilization: 95, capacity: 30, totalClasses: 18 },
    { room: 'Lab 2', utilization: 87, capacity: 30, totalClasses: 16 },
    { room: 'Lab 3', utilization: 76, capacity: 25, totalClasses: 14 }
  ]

  const subjectCoverageData = [
    { subject: 'Data Structures', scheduled: 24, planned: 24, completion: 100 },
    { subject: 'Database Systems', scheduled: 20, planned: 22, completion: 91 },
    { subject: 'Web Development', scheduled: 18, planned: 20, completion: 90 },
    { subject: 'Software Engineering', scheduled: 16, planned: 18, completion: 89 },
    { subject: 'Operating Systems', scheduled: 22, planned: 24, completion: 92 },
    { subject: 'Machine Learning', scheduled: 15, planned: 18, completion: 83 },
    { subject: 'Computer Networks', scheduled: 19, planned: 20, completion: 95 },
    { subject: 'Project Management', scheduled: 12, planned: 14, completion: 86 }
  ]

  const weeklyTrendsData = [
    { week: 'Week 1', classesScheduled: 145, conflicts: 3, efficiency: 88 },
    { week: 'Week 2', classesScheduled: 152, conflicts: 1, efficiency: 94 },
    { week: 'Week 3', classesScheduled: 148, conflicts: 2, efficiency: 91 },
    { week: 'Week 4', classesScheduled: 156, conflicts: 0, efficiency: 97 },
    { week: 'Week 5', classesScheduled: 151, conflicts: 4, efficiency: 85 },
    { week: 'Week 6', classesScheduled: 149, conflicts: 1, efficiency: 93 }
  ]

  const departmentDistributionData = [
    { name: 'Computer Science', value: 35, hours: 420, color: '#3B82F6' },
    { name: 'Information Tech', value: 28, hours: 336, color: '#10B981' },
    { name: 'Electronics', value: 22, hours: 264, color: '#F59E0B' },
    { name: 'Mechanical', value: 15, hours: 180, color: '#EF4444' }
  ]

  const freeHourAnalysisData = [
    { day: 'Monday', freeSlots: 12, utilizedSlots: 36, wastedSlots: 4 },
    { day: 'Tuesday', freeSlots: 15, utilizedSlots: 33, wastedSlots: 6 },
    { day: 'Wednesday', free极市: 8, utilizedSlots: 38, wastedSlots: 2 },
    { day: 'Thursday', freeSlots: 18, utilizedSlots: 28, wastedSlots: 5},
    { day: 'Friday', freeSlots: 22, utilizedSlots: 24, wastedSlots: 10 },
    { day: 'Saturday', freeSlots: 35, utilizedSlots: 12, wastedSlots: 5 }
  ]

  const keyMetrics = [
    { title: 'Total Timetables', value: '67', change: '+8 this month', icon: Calendar, color: 'bg-blue-500' },
    { title: 'Faculty Utilization', value: '87%', change: '+5% improvement', icon: Users, color: 'bg-green-500' },
    { title: 'Room Efficiency', value: '82%', change: 'Optimal usage', icon: Building, color: 'bg-purple-500' },
    { title: 'Conflict Resolution', value: '94%', change: '98% success rate', icon: Target, color: 'bg-orange-500' }
  ]

  const exportReport = (format: 'pdf' | 'excel' | 'csv') => {
    console.log(`Exporting ${reportType} report as ${format.toUpperCase()}`)
  }

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#F97316']

  return (
    <div className="p-4 md:p-6 space极市-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl text-gray-900 mb-2">Reports & Analytics</h1>
          <p className="text-gray-600">Comprehensive insights into classroom utilization, faculty workload, and scheduling efficiency.</p>
        </div>
        <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-2">
          <Button onClick={() => onNavigate('dashboard')} variant="outline">
            <TrendingUp className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex gap-1">
            <Button onClick={() => exportReport('pdf')} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1" />
              PDF
            </Button>
            <Button onClick={() => exportReport('excel')} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1" />
              Excel
            </Button>
            <Button onClick={() => exportReport('csv')} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1" />
              CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="极市-5 w-5 mr-2 text-blue-600" />
            Report Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-gray-600 mb-2 block">Time Period</label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current-semester">Current Semester</SelectItem>
                  <SelectItem value="last-semester">Last Semester</SelectItem>
                  <SelectItem value="current-month">Current Month</SelectItem>
                  <SelectItem value="last-month">Last Month</SelectItem>
                  <SelectItem value="current-week">Current Week</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-gray-600 mb-2 block">Department</label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="极市">All Departments</SelectItem>
                  <SelectItem value="computer-science">Computer Science</SelectItem>
                  <SelectItem value="information-technology">Information Technology</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                  <SelectItem value="mechanical">Mechanical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-gray-600 mb-2 block">Report Type</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Report Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="overview">Overview Report</SelectItem>
                  <SelectItem value="faculty">Faculty Workload</SelectItem>
                  <SelectItem value="classroom">Classroom Utilization</SelectItem>
                  <SelectItem value="schedule">Schedule Analysis</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {keyMetrics.map((metric, index) => {
          const IconComponent = metric.icon
          return (
            <Card key={index} className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{metric.title}</p>
                    <p className="text-2xl md:text-3xl text-gray-900">{metric.color}</p>
                    <p className="text-sm text-green-600 mt-1">{metric.change}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-lg ${metric.color} flex items-center justify-center`}>
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Main Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Faculty Workload Chart */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2 text-blue-600" />
              Faculty Workload Analysis
            </CardTitle>
            <CardDescription>
              Current vs maximum teaching hours per faculty member
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={facultyWorkloadData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} fontSize={10} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="hours" fill="#3B82F6" name="Current Hours" />
                <Bar dataKey="maxHours" fill="#E5E7EB" name="Max Hours" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Classroom Utilization */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Building className="h-5 w-5 mr-2 text-blue-600" />
              Classroom Utilization Rates
            </CardTitle>
            <CardDescription>
              Percentage utilization across all classrooms and labs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={classroomUtilizationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="room" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="utilization" fill="#10B981" name="Utilization %" />

              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics Tabs */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="极市 items-center">
            <FileText className="h-5 w-5 mr-2 text-blue-600" />
            Detailed Analytics
          </CardTitle>
         极市 <CardDescription>
            Comprehensive breakdown of scheduling metrics and trends
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="subjects" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="subjects">Subject Coverage</TabsTrigger>
              <TabsTrigger value="trends">Weekly Trends</TabsTrigger>
              <TabsTrigger value="distribution">Department Distribution</TabsTrigger>
              <TabsTrigger value="freehours">Free Hour Analysis</TabsTrigger>
            </TabsList>
            
            <TabsContent value="subjects" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-lg mb-4">Subject Schedule Completion</h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={subjectCoverageData}>
                      <CartesianGrid strokeDasharray="3 极市" />
                      <XAxis dataKey="subject" angle={-45} textAnchor="end" height={100} fontSize={10} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="completion" fill="#3B82F6" name="Completion %" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                
                <div>
                  <h4 className="text-lg mb-4">Subject Coverage Details</h4>
                  <div className="space-y-3">
                    {subjectCoverageData.map((subject, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <h5 className="text-sm">{subject.subject}</h5>
                          <p className="text-xs text-gray-600">
                            {subject.scheduled}/{subject.planned} classes scheduled
                          </p>
                        </div>
                        <Badge 
                          variant={subject.completion >= 95 ? "default" : subject.completion >= 85 ? "secondary" : "destructive"}
                          className="text-xs"
                        >
                          {subject.completion}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="trends" className="space-y-4">
              <div>
                <h4 className="text-lg mb-4">Weekly Scheduling Trends</h4>
               <ResponsiveContainer width="100%" height={400}>

                  <LineChart data={weeklyTrendsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="classesScheduled" stroke="#3B82F6" strokeWidth={2} name="Classes Scheduled" />
                    <Line type="monotone" dataKey="efficiency" stroke="#10B981" strokeWidth={2} name="Efficiency %" />
                   <Line type="monotone" dataKey="conflicts" stroke="#EF4444" strokeWidth={2} name="Conflicts" />

                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>
            
            <TabsContent value="distribution" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-lg mb-4">Department Workload Distribution</h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={departmentDistributionData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}%`}
                      >
                        {departmentDistributionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                <div>
                  <h4 className="text-lg mb-4">Department Statistics</h4>
                  <div className="space-y-4">
                    {departmentDistributionData.map((dept, index) => (
                      <div key={index} className="flex items-center justify-between p-3极市 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-4 h-4 rounded-full" 
                            style={{ backgroundColor: dept.color }}
                          ></div>
                          <div>
                            <h5 className="text-sm">{dept.name}</h5>
                            <p className="text-xs text-gray-600">{dept.hours} hours/week</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {dept.value}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="freehours" className="space-y-4">
              <div>
                <h4 className="text-lg mb-4">Free Hour Analysis by Day</h4>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={freeHourAnalysisData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="freeSlots" stackId="1" stroke="#10B981" fill="#10B981" name="Free Slots" />
                    <Area type="monotone" dataKey="utilizedSlots" stackId="1" stroke="#3B82F6" fill="#3B82F6" name="Utilized Slots" />
                    <Area type="monotone" dataKey="wastedSlots" stackId="1" stroke="#EF4444" fill="#EF4444" name="Wasted Slots" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Summary Report */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="h-5 w-5 mr-2 text-blue-600" />
            Executive Summary
          </CardTitle>
          <CardDescription>
            Key insights and recommendations for the current reporting period
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg mb-4">Key Achievements</h4>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-gray-900">94% conflict resolution rate achieved</p>
                    <p className="text-xs text-gray-600">6% improvement from last semester</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-gray-900">87% average faculty utilization</p>
                    <p className="text-xs text-gray-600">Optimal workload distribution</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-gray-900">82% classroom efficiency rate</p>
                    <p className="text-xs text-gray-600">Lab utilization at 86%</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg mb-4">Recommendations</h4>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-gray-900">Optimize Thursday and Friday schedules</p>
                    <p className="text-xs text-gray-600">High number of free slots detected</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text极市-900">Balance workload for junior faculty</p>
                    <p className="text-xs text-gray-600">Some faculty below 80% utilization</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2极市 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-gray-900">Consider additional lab sessions</p>
                    <p className="text-xs text-gray-600">High demand for practical courses</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}