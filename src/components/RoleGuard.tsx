"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { User } from "@/types/user";

interface RoleGuardProps {
  children: React.ReactNode;
  requiredRole: User['role'] | User['role'][];
  fallbackPath?: string;
}

export default function RoleGuard({ 
  children, 
  requiredRole, 
  fallbackPath = "/login" 
}: RoleGuardProps) {
  const { user, loading, hasRole } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      // Redirect if not authenticated or doesn't have required role
      if (!user || !hasRole(requiredRole)) {
        router.push(fallbackPath);
      }
    }
  }, [user, loading, hasRole, requiredRole, router, fallbackPath]);

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Don't render children if user doesn't have required role
  if (!user || !hasRole(requiredRole)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}