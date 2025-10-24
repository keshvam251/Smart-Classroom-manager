"use client";

import { Header } from '@/components/shared/Header'
import { NotificationSystem } from '@/components/shared/NotificationSystem'
import RoleGuard from '@/components/RoleGuard'

export default function HODLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <RoleGuard requiredRole="hod">
      <Header />
      <main className="min-h-screen bg-gray-50 pt-16">
        {children}
      </main>
      <NotificationSystem />
    </RoleGuard>
  )
}