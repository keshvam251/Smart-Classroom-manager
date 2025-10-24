'use client'

import { useRouter } from 'next/navigation'
import { HODDashboard } from '@/components/hod/dashboard'
import { Header } from '@/components/shared/Header'

export default function HODDashboardPage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/hod/${page}`)
  }

  return (
    <>
      
      <HODDashboard onNavigate={handleNavigate} />
    </>
  )
}