"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {  LayoutGrid } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import SignInForm from "@/components/SignInForm";
import RequestAccessForm from "@/components/RequestAccessForm";

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState("signin");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  
  const { user, loading } = useAuth();

  // Redirect if user is already logged in
  useEffect(() => {
    if (user && !loading) {
      redirectToDashboard(user.role);
    }
  }, [user, loading, router]);

  const redirectToDashboard = (role: string) => {
    switch (role) {
      case "admin":
        router.push("/admin/dashboard");
        break;
      case "hod":
        router.push("/hod/dashboard");
        break;
      case "faculty":
        router.push("/faculty/dashboard");
        break;
      case "student":
        router.push("/student/dashboard");
        break;
      default:
        router.push("/dashboard");
    }
  };

  // Show loading while checking authentication state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 antialiased">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Don't render login form if user is already authenticated
  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 antialiased">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4 antialiased relative">
      {/* Background image with overlay */}
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat "
           style={{ backgroundImage: "url('/LoginBG.png')" }}></div>
      
      <div className="relative z-10 flex flex-col items-center justify-center space-y-4 mb-8">
        <div className="w-16 h-16 rounded-full flex items-center justify-center bg-blue-700">
          <svg className="h-10 w-10 text-white" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm8 14.8l-8 4-8-4v-9.6l8-4 8 4v9.6zM12 4.4L4 8.4v8l8 4 8-4v-8l-8-4zm0 2.2l-5 2.5v5.8l5 2.5 5-2.5V9.1l-5-2.5zm0 1.2l3.4 1.7v3.5L12 14.7l-3.4-1.7V9.3L12 7.8z" />
          </svg>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900">
          Let's Start Learning
        </h1>
        <p className="text-sm text-gray-600">
          Please login or Request-Access to continue
        </p>
      </div>
      
      <div className="relative z-10 w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden p-8">
        <div className="text-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Welcome back
          </h2>
          <p className="text-sm text-gray-500">
            Choose an option to continue
          </p>
        </div>
        
        <div className="flex justify-center mb-6 space-x-2">
          <button
            onClick={() => setActiveTab("signin")}
            className={`flex items-center space-x-2 py-2 px-4 rounded-full font-medium transition-colors ${
              activeTab === "signin"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-transparent text-gray-700 hover:bg-gray-100"
            }`}
          >
            <span>Sign In</span>
          </button>
          <button
            onClick={() => setActiveTab("request")}
            className={`flex items-center space-x-2 py-2 px-4 rounded-full font-medium transition-colors ${
              activeTab === "request"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-transparent text-gray-700 hover:bg-gray-100"
            }`}
          >
            <span>Request Access</span>
          </button>
        </div>
        
        {activeTab === "signin" ? (
          <SignInForm isLoading={isLoading} setIsLoading={setIsLoading} />
        ) : (
          <RequestAccessForm onSuccess={() => setActiveTab("signin")} />
        )}
        
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500 flex items-center justify-center space-x-1">
            <LayoutGrid className="h-4 w-4 text-blue-600" />
            <span>Campus Management System</span>
          </p>
        </div>
      </div>
    </div>
  );
}