'use client'

import { useRouter } from 'next/navigation'
import { TimetableModule } from '@/components/TimetableManagment'
import { Header } from '@/components/shared/Header'

export default function FacultyTimetablePage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/faculty/${page}`)
  }

  return (
    <>
     
      <TimetableModule userRole="faculty" onNavigate={handleNavigate} />
    </>
  )
}