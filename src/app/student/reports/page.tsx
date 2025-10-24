'use client'

import { useRouter } from 'next/navigation'
import { ReportsAnalytics } from '@/components/ReportAnalytics'
import { Header } from '@/components/shared/Header'

export default function StudentReportsPage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/student/${page}`)
  }

  return (
    <>
    
      <ReportsAnalytics userRole="student" onNavigate={handleNavigate} />
    </>
  )
}