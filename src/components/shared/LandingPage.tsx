'use client'

import { useRouter } from 'next/navigation'
import { Calendar,  Shield, BarChart3,  CheckCircle } from 'lucide-react'
import FAQsPage from './Faqs'
import HeroSection from './Hero'
import { Footer } from './Footer'
import Reviews from './Review'
import Features from './Services'

export function LandingPage() {
  const router = useRouter()

  const features = [
    {
      icon: Calendar,
      title: "Automatic Timetable Generator",
      description: "AI-powered scheduling that creates conflict-free timetables automatically based on faculty availability and classroom capacity."
    },
    {
      icon: CheckCircle,
      title: "Conflict-Free Scheduling",
      description: "Advanced algorithms ensure no scheduling conflicts between subjects, faculty, and classrooms with real-time validation."
    },
    {
      icon: Shield,
      title: "Role-Based Access",
      description: "Secure access control for Admins, HODs, Faculty, and Students with appropriate permissions for each role."
    },
    {
      icon: BarChart3,
      title: "Reports & Analytics",
      description: "Comprehensive reporting on classroom utilization, faculty workload, and scheduling analytics for better resource management."
    }
  ]

  const stats = [
    { label: "Educational Institutions", value: "500+" },
    { label: "Faculty Members", value: "10,000+" },
    { label: "Students Served", value: "200,000+" },
    { label: "Timetables Generated", value: "50,000+" }
  ]

  return (
   <div>
    <HeroSection/>
    <FAQsPage/>
    <Reviews/>
    <Features/>
    <Footer/>
   </div>
  )
}