'use client'

import { useRouter } from 'next/navigation'
import { AdminDashboard } from '@/components/admin/dashboard'
import { Header } from '@/components/shared/Header'

export default function AdminDashboardPage() {
  const router = useRouter()
  
  const handleNavigate = (page: string) => {
    router.push(`/admin/${page}`)
  }

  return (
    <>
     
      <AdminDashboard onNavigate={handleNavigate} />
    </>
  )
}