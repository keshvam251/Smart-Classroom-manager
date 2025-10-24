'use client'

import { Header } from "@/components/shared/Header";
import { LandingPage } from "@/components/shared/LandingPage"
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Modern Animated Loader Component
function ModernLoader({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="text-center">
        {/* Animated Logo */}
        <div className="relative mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg animate-pulse">
            <span className="text-white font-bold text-xl">JH</span>
          </div>
          
          {/* Pulsing rings */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 border-4 border-blue-200 rounded-2xl animate-ping opacity-75"></div>
            <div className="absolute inset-2 border-4 border-blue-300 rounded-xl animate-ping opacity-50 delay-300"></div>
          </div>
        </div>

        {/* Animated dots */}
        <div className="flex justify-center space-x-2 mb-6">
          <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>

        {/* Text with gradient */}
        <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
          Smart Classroom
        </h2>
        <p className="text-gray-600 mb-4">{message}</p>
        
        {/* Progress bar */}
        <div className="w-48 h-2 bg-gray-200 rounded-full mx-auto overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full animate-progress"></div>
        </div>
      </div>
    </div>
  );
}

// Redirecting Loader Component
function RedirectingLoader({ role }: { role: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-teal-50">
      <div className="text-center">
        {/* Success animation */}
        <div className="relative mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
            <svg className="w-10 h-10 text-white animate-check" viewBox="0 0 24 24" fill="none">
              <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          
          {/* Circular progress */}
          <div className="absolute -inset-4 border-4 border-green-200 rounded-full animate-spin-slow"></div>
        </div>

        {/* Content */}
        <h2 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent mb-2">
          Welcome back!
        </h2>
        <p className="text-gray-600 mb-2">Redirecting to your {role} dashboard</p>
        
        {/* Role badge */}
        <div className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium capitalize mb-4">
          {role} Access
        </div>

        {/* Animated progress */}
        <div className="w-48 h-2 bg-gray-200 rounded-full mx-auto overflow-hidden">
          <div className="h-full bg-gradient-to-r from-green-400 to-teal-400 rounded-full animate-progress-slow"></div>
        </div>

        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-green-400 rounded-full opacity-30 animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.5}s`,
                animationDuration: `${3 + Math.random() * 2}s`
              }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && !loading) {
      // Redirect to the appropriate dashboard based on user role
      const timer = setTimeout(() => {
        router.push(`/${user.role}/dashboard`);
      }, 2000); // Show the redirect animation for 2 seconds
      
      return () => clearTimeout(timer);
    }
  }, [user, loading, router]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <>
        <Header />
        <ModernLoader message="Checking authentication..." />
      </>
    );
  }

  // If user is logged in, show redirecting animation
  if (user) {
    return (
      <>
        <Header />
        <RedirectingLoader role={user.role} />
      </>
    );
  }

  // Show landing page for non-authenticated users
  return (
    <>
      <Header />
      <LandingPage />
    </>
  );
}