'use client'

import { useRouter } from 'next/navigation'
import { StudentDashboard } from '@/components/student/dashboard'
import { Header } from '@/components/shared/Header'

export default function StudentDashboardPage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/student/${page}`)
  }

  return (
    <>
     
      <StudentDashboard onNavigate={handleNavigate} />
    </>
  )
}