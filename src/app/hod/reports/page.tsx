'use client'

import { useRouter } from 'next/navigation'
import { ReportsAnalytics } from '@/components/ReportAnalytics'
import { Header } from '@/components/shared/Header'

export default function HODReportsPage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/hod/${page}`)
  }

  return (
    <>
    
      <ReportsAnalytics userRole="hod" onNavigate={handleNavigate} />
    </>
  )
}