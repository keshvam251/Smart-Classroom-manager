'use client'

import { useRouter } from 'next/navigation'
import { ReportsAnalytics } from '@/components/ReportAnalytics'
import { Header } from '@/components/shared/Header'

export default function AdminReportsPage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/admin/${page}`)
  }

  return (
    <>
   
      <ReportsAnalytics userRole="admin" onNavigate={handleNavigate} />
    </>
  )
}