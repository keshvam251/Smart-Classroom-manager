'use client'

import { useRouter } from 'next/navigation'
import { FacultyDashboard } from '@/components/faculty/dashboard'
import { Header } from '@/components/shared/Header'

export default function FacultyDashboardPage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/faculty/${page}`)
  }

  return (
    <>
    
      <FacultyDashboard onNavigate={handleNavigate} />

    </>
  )
}