'use client'

import { useRouter } from 'next/navigation'
import { TimetableModule } from '@/components/TimetableManagment'
import { Header } from '@/components/shared/Header'

export default function StudentTimetablePage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/student/${page}`)
  }

  return (
    <>
      
      <TimetableModule userRole="student" onNavigate={handleNavigate} />
    </>
  )
}