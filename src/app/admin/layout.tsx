"use client";

import { Header } from '@/components/shared/Header'
import { NotificationSystem } from '@/components/shared/NotificationSystem'
import RoleGuard from '@/components/RoleGuard'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <RoleGuard requiredRole="admin">
      <Header />
      <main className="min-h-screen bg-gray-50 ">
        {children}
      </main>
      <NotificationSystem />
    </RoleGuard>
  )
}