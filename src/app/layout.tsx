import type { Metadata } from 'next'
import { Nunito } from 'next/font/google'
import './globals.css'
import { AuthProvider } from "@/context/AuthContext"
import { Toaster } from 'sonner'

const inter = Nunito({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Smart Classroom & Timetable Scheduler',
  description: 'Government of Jharkhand Education Management System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
       <Toaster 
          position="top-right" 
          richColors 
          closeButton 
        />
        {children}
        </AuthProvider>
        </body>
    </html>
  )
}