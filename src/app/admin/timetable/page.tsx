'use client'

import { useRouter } from 'next/navigation'
import { TimetableModule } from '@/components/TimetableManagment'
import { Header } from '@/components/shared/Header'

export default function AdminTimetablePage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/admin/${page}`)
  }

  return (
    <>
      
      <TimetableModule userRole="admin" onNavigate={handleNavigate} />
    </>
  )
}