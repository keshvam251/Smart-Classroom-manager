'use client'

import { useRouter } from 'next/navigation'
import { TimetableModule } from '@/components/TimetableManagment'
import { Header } from '@/components/shared/Header'

export default function HODTimetablePage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/hod/${page}`)
  }

  return (
    <>
    
      <TimetableModule userRole="hod" onNavigate={handleNavigate} />
    </>
  )
}