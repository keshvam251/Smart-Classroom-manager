'use client'

import { useRouter } from 'next/navigation'
import { ReportsAnalytics } from '@/components/ReportAnalytics'
import { Header } from '@/components/shared/Header'

export default function FacultyReportsPage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/faculty/${page}`)
  }

  return (
    <>
    
      <ReportsAnalytics userRole="faculty" onNavigate={handleNavigate} />
    </>
  )
}