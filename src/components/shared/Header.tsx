'use client'

import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Bell,  LogOut, Home, Calendar, BarChart3, BookOpen, Phone, Info, LogIn } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'

interface HeaderProps {
  // Props can be removed since we're using useAuth hook
}

export function Header({}: HeaderProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, loading, signOut } = useAuth()
  
  const isLoggedIn = !!user
  const userRole = user?.role || null
  
  // Get current page from pathname
  const pathSegments = pathname.split('/').filter(segment => segment)
  const currentPage = pathSegments[pathSegments.length - 1] || 'landing'

  const navigationItems = isLoggedIn ? [
    { label: 'Dashboard', page: 'dashboard', icon: Home },
    { label: 'Timetable', page: 'timetable', icon: Calendar },
    { label: 'Reports', page: 'reports', icon: BarChart3 },
  ] : [
    { label: 'Home', page: '', icon: Home },
    { label: 'Features', page: 'features', icon: BarChart3 },
    { label: 'About', page: 'about', icon: Info },
    { label: 'Contact', page: 'contact', icon: Phone },
  ]

  const handleNavigate = (page: string) => {
    if (isLoggedIn && userRole && page !== '') {
      router.push(`/${userRole}/${page}`)
    } else if (page === 'login') {
      router.push('/login')
    } else {
      router.push(`/${page}`)
    }
  }

  const handleLogout = async () => {
    try {
      await signOut()
      router.push('/')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return (
    <>
      {/* Main Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Title - Always visible */}
            <div 
              className="flex items-center  space-x-3 cursor-pointer flex-shrink-0" 
              onClick={() => handleNavigate('')}
            >
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">JH</span>
              </div>
              <div className="hidden md:block min-w-0">
                <h1 className="text-lg font-semibold text-gray-900 truncate">
                  Smart Classroom & Timetable Scheduler
                </h1>
                <p className="text-sm text-gray-600 truncate">Government of Jharkhand</p>
              </div>
              <div className="md:hidden min-w-0">
                <h1 className="text-sm font-semibold text-gray-900 truncate">Smart Classroom</h1>
                <p className="text-xs text-gray-600 truncate">Govt. of Jharkhand</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-4 flex-shrink-0">
              {navigationItems.map((item) => {
                const IconComponent = item.icon
                return (
                  <Button
                    key={item.label}
                    variant={currentPage === item.page ? "default" : "ghost"}
                    onClick={() => handleNavigate(item.page)}
                    className="flex items-center gap-2 px-3"
                    size="sm"
                  >
                    <IconComponent className="h-4 w-4" />
                    <span className="hidden lg:inline">{item.label}</span>
                  </Button>
                )
              })}
            </nav>

            {/* User Actions */}
            <div className="flex items-center space-x-3 flex-shrink-0">
              {loading ? (
                // Loading state
                <div className="hidden md:flex items-center space-x-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
              ) : isLoggedIn ? (
                <>
                  <Button variant="ghost" size="icon" className="relative hidden md:flex">
                    <Bell className="h-5 w-5" />
                    <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      3
                    </span>
                  </Button>
                  
                  <div className="hidden md:flex items-center space-x-2 bg-blue-50 px-3 py-1.5 rounded-lg max-w-[180px]">
                    <Avatar className="h-7 w-7 flex-shrink-0">
                      <AvatarImage src={user.photoURL || ''} />
                      <AvatarFallback className="bg-blue-100 text-blue-600 text-xs">
                        {user.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-medium truncate text-gray-900">
                        {user.displayName || user.email?.split('@')[0]}
                      </span>
                      <span className="text-xs text-blue-600 capitalize truncate">
                        {userRole}
                      </span>
                    </div>
                  </div>
                  
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="hidden md:flex items-center gap-1"
                    size="sm"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden lg:inline">Logout</span>
                  </Button>
                </>
              ) : (
                <Button 
                  onClick={() => handleNavigate('login')} 
                  className="hidden md:flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
                  size="sm"
                >
                  <LogIn className="h-4 w-4" />
                  <span className="hidden lg:inline">Login to Portal</span>
                  <span className="lg:hidden">Login</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation - Fixed at bottom */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 md:hidden">
        <div className="flex justify-around items-center h-16">
          {navigationItems.slice(0, 4).map((item) => {
            const IconComponent = item.icon
            const isActive = currentPage === item.page
            return (
              <button
                key={item.label}
                onClick={() => handleNavigate(item.page)}
                className={`flex flex-col items-center justify-center w-16 h-16 ${
                  isActive ? 'text-blue-600' : 'text-gray-600'
                }`}
              >
                <IconComponent className="h-5 w-5 mb-1" />
                <span className="text-xs">{item.label}</span>
              </button>
            )
          })}
          
          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="flex flex-col items-center justify-center w-16 h-16 text-gray-600"
            >
              <LogOut className="h-5 w-5 mb-1" />
              <span className="text-xs">Logout</span>
            </button>
          ) : (
            <button
              onClick={() => handleNavigate('login')}
              className="flex flex-col items-center justify-center w-16 h-16 text-gray-600"
            >
              <LogIn className="h-5 w-5 mb-1" />
              <span className="text-xs">Login</span>
            </button>
          )}
        </div>
      </nav>

      {/* Padding for mobile bottom navigation */}
      <div className="pb-16 md:pb-0"></div>
    </>
  )
}