"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Header } from "@/components/shared/Header"
import { Footer } from "@/components/shared/Footer"
import Link from "next/link"

const features = [
  {
    title: "Smart Timetable Management",
    description: "Interactive drag-and-drop timetable creation with conflict detection",
    icon: "📅",
    details: "Create, modify, and optimize class schedules with intuitive visual tools. Automatic conflict detection prevents overlapping classes and resource allocation issues."
  },
  {
    title: "Faculty Workload Analysis",
    description: "Monitor and balance teaching hours across all faculty members",
    icon: "👨‍🏫",
    details: "Track faculty teaching hours, ensure fair distribution of workload, and prevent burnout with visual analytics and reporting tools."
  },
  {
    title: "Classroom Utilization",
    description: "Maximize resource usage with detailed room occupancy analytics",
    icon: "🏫",
    details: "Analyze classroom and lab usage patterns to optimize space utilization and identify underused resources for better planning."
  },
  {
    title: "Attendance Tracking",
    description: "Automated attendance monitoring with detailed analytics",
    icon: "📊",
    details: "Track student attendance patterns, generate reports, and identify trends to improve student engagement and performance."
  },
  {
    title: "Conflict Resolution",
    description: "Automated detection and resolution of scheduling conflicts",
    icon: "⚡",
    details: "Our system automatically identifies and suggests resolutions for scheduling conflicts, ensuring smooth operations with a 95% success rate."
  },
  {
    title: "Department Analytics",
    description: "Comprehensive breakdown of scheduling metrics by department",
    icon: "📈",
    details: "Gain insights into departmental workload distribution, teaching hours, and resource allocation for informed decision making."
  }
]

// Data for charts with proper typing
interface FacultyWorkloadData {
  name: string;
  hours: number;
  maxHours: number;
  fill: string;
}

const facultyWorkloadData: FacultyWorkloadData[] = [
  { name: 'Dr. Rajesh Kumar', hours: 18, maxHours: 20, fill: '#3b82f6' },
  { name: 'Prof. Sunita Sharma', hours: 16, maxHours: 20, fill: '#10b981' },
  { name: 'Dr. Amit Singh', hours: 14, maxHours: 20, fill: '#8b5cf6' },
  { name: 'Ms. Priya Verma', hours: 12, maxHours: 20, fill: '#f97316' },
  { name: 'Dr. Vijay Patel', hours: 10, maxHours: 20, fill: '#ec4899' },
]

interface RoomUtilizationData {
  name: string;
  utilization: number;
  fill: string;
}

const roomUtilizationData: RoomUtilizationData[] = [
  { name: 'Room 201', utilization: 75, fill: '#3b82f6' },
  { name: 'Room 203', utilization: 65, fill: '#10b981' },
  { name: 'Room 205', utilization: 45, fill: '#8b5cf6' },
  { name: 'Lab 1', utilization: 85, fill: '#f97316' },
  { name: 'Lab 2', utilization: 60, fill: '#ec4899' },
  { name: 'Lab 3', utilization: 70, fill: '#f59e0b' },
]

interface DepartmentData {
  name: string;
  value: number;
  fill: string;
}

const departmentData: DepartmentData[] = [
  { name: 'Computer Science', value: 35, fill: '#3b82f6' },
  { name: 'Information Tech', value: 28, fill: '#10b981' },
  { name: 'Electronics', value: 22, fill: '#8b5cf6' },
  { name: 'Mechanical', value: 15, fill: '#f97316' },
]

// Custom label renderer for pie chart to fix the TypeScript error
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }: any) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 text-gray-800">
     <Header/>
      <div className="container mx-auto px-4 py-12 text-center">
        <motion.h1 
          className="text-4xl md:text-6xl font-bold mb-6 text-blue-800"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          Smart Classroom & Timetable Scheduler
        </motion.h1>
        <motion.p 
          className="text-xl text-gray-600 max-w-3xl mx-auto mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Advanced features designed to streamline educational institution management
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
            Explore Features
          </Button>
        </motion.div>
      </div>

      {/* Features Grid */}
      <div className="container mx-auto px-4 py-12">
        <motion.h2 
          className="text-3xl font-bold text-center mb-12 text-blue-800"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          Powerful Features
        </motion.h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -5 }}
            >
              <Card className="h-full transition-all duration-300 hover:shadow-lg border-blue-100">
                <CardHeader>
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <CardTitle className="text-blue-800">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{feature.details}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Analytics Section */}
      <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <motion.h2 
            className="text-3xl font-bold text-center mb-12 text-blue-800"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            Detailed Analytics & Reporting (Demo)
          </motion.h2>
          
          <Tabs defaultValue="workload" className="w-full">
            <TabsList className="grid grid-cols-3 mb-8 w-full max-w-md mx-auto">
              <TabsTrigger value="workload">Faculty Workload</TabsTrigger>
              <TabsTrigger value="utilization">Room Utilization</TabsTrigger>
              <TabsTrigger value="department">Department Stats</TabsTrigger>
            </TabsList>
            
            <TabsContent value="workload">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Faculty Workload Analysis</CardTitle>
                    <CardDescription>Current vs maximum teaching hours per faculty member</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={facultyWorkloadData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" domain={[0, 20]} />
                          <YAxis dataKey="name" type="category" width={100} />
                          <Tooltip />
                          <Bar dataKey="hours" name="Current Hours" radius={[0, 4, 4, 0]}>
                            {facultyWorkloadData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {facultyWorkloadData.map((faculty, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm font-medium">{faculty.name}</span>
                          <div className="flex items-center">
                            <span className="text-sm mr-2">{faculty.hours}h / {faculty.maxHours}h</span>
                            <div className="w-16 h-2 bg-gray-200 rounded-full">
                              <div 
                                className="h-full rounded-full" 
                                style={{ 
                                  width: `${(faculty.hours / faculty.maxHours) * 100}%`, 
                                  backgroundColor: faculty.fill 
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
            
            <TabsContent value="utilization">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Classroom Utilization Rates</CardTitle>
                    <CardDescription>Percentage utilization across all classrooms and labs</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={roomUtilizationData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip />
                          <Bar dataKey="utilization" name="Utilization %" radius={[4, 4, 0, 0]}>
                            {roomUtilizationData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
            
            <TabsContent value="department">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Department Workload Distribution</CardTitle>
                    <CardDescription>Teaching hours allocation across departments</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={departmentData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={renderCustomizedLabel}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {departmentData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-4">
                      {departmentData.map((dept, index) => (
                        <div key={index} className="flex items-center">
                          <div className="w-4 h-4 mr-2 rounded-full" style={{ backgroundColor: dept.fill }}></div>
                          <span className="text-sm">{dept.name}: {dept.value}%</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Stats Section */}
      <div className="container mx-auto px-4 py-16">
        <motion.h2 
          className="text-3xl font-bold text-center mb-12 text-blue-800"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          System Performance (Demo)
        </motion.h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
          >
            <Card className="text-center p-6 bg-blue-50 border-blue-200">
              <CardTitle className="text-blue-800">Total Timetables</CardTitle>
              <div className="text-3xl font-bold my-4 text-blue-600">+8 this month</div>
              <Badge className="bg-blue-500">Active</Badge>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <Card className="text-center p-6 bg-green-50 border-green-200">
              <CardTitle className="text-green-800">Faculty Utilization</CardTitle>
              <div className="text-3xl font-bold my-4 text-green-600">+5% improvement</div>
              <Badge className="bg-green-500">Optimized</Badge>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            viewport={{ once: true }}
          >
            <Card className="text-center p-6 bg-purple-50 border-purple-200">
              <CardTitle className="text-purple-800">Room Efficiency</CardTitle>
              <div className="text-3xl font-bold my-4 text-purple-600">Optimal usage</div>
              <Badge className="bg-purple-500">Efficient</Badge>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <Card className="text-center p-6 bg-orange-50 border-orange-200">
              <CardTitle className="text-orange-800">Conflict Resolution</CardTitle>
              <div className="text-3xl font-bold my-4 text-orange-600">95% success rate</div>
              <Badge className="bg-orange-500">Effective</Badge>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-blue-800 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <motion.h2 
            className="text-3xl font-bold mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            Ready to Transform Your Institution?
          </motion.h2>
          <motion.p 
            className="text-xl mb-8 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
          >
            Join hundreds of educational institutions using our platform to streamline their operations.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
          >

            <Link href={"/login"}>
            <Button size="lg" variant="secondary" className="bg-white text-blue-800 hover:bg-gray-100">
              Get Started Today
            </Button>
            </Link>
            
          </motion.div>
        </div>
      </div>
      <Footer/>
    </div>
  )
}