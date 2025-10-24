"use client";
import Link from "next/link";
import { Plus, ArrowRight, Sparkles, BookOpen, Users, Brain } from "lucide-react";
import Image from "next/image";
import { Dancing_Script } from "next/font/google";

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["400", "700"],
});

export default function HeroSection() {
  return (
    <section className="w-full bg-gradient-to-br from-blue-50 via-white to-indigo-50 sm:mt-0 -mt-16 py-10 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-72 bg-gradient-to-r from-blue-400/10 to-indigo-400/10 -skew-y-6 -translate-y-1/2"></div>
      <div className="absolute top-20 right-10 w-24 h-24 bg-blue-200/30 rounded-full blur-xl"></div>
      <div className="absolute bottom-10 left-10 w-32 h-32 bg-indigo-200/30 rounded-full blur-xl"></div>
      
      <div className="max-w-6xl mx-auto px-4 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          {/* Left content */}
          <div className="flex-1">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              <span>Transform Your Teaching Experience</span>
            </div>

            {/* Heading */}
            <h1 className={`text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight ${dancingScript.className}`}>
              Revolutionize Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Classroom</span> With Smart Technology
            </h1>

            {/* Subheading */}
            <p className="mt-6 text-lg text-gray-700 leading-relaxed">
              Our innovative platform brings cutting-edge technology to education, creating immersive learning experiences that engage students and simplify teaching. Join thousands of educators who are transforming their classrooms today.
            </p>

            {/* Stats */}
            <div className="flex flex-wrap gap-6 mt-8">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-900">10,000+</span>
                <span className="text-gray-600">Educators</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <span className="font-semibold text-gray-900">50,000+</span>
                <span className="text-gray-600">Lessons</span>
              </div>
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" />
                <span className="font-semibold text-gray-900">95%</span>
                <span className="text-gray-600">Satisfaction</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-4 text-white 
                         font-medium shadow-lg hover:shadow-xl transition-all duration-300 hover:gap-3 group"
              >
                <Plus className="w-5 h-5" />
                Start Learning Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center rounded-full border border-gray-300 px-8 py-4 font-medium 
                         text-gray-700 hover:bg-gray-50 hover:shadow-md transition-all duration-300"
              >
                Log In to Your Account
              </Link>
            </div>
          </div>

          {/* Right content - Image */}
          <div className="flex-1">
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-2xl blur-lg opacity-20"></div>
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border-8 border-white">
                <Image
                  src="/dashboard-preview.png"
                  alt="Smart Classroom Dashboard Preview"
                  width={600}
                  height={400}
                  className="w-full h-auto"
                />
              </div>
              
              {/* Floating elements */}
              <div className="absolute -bottom-4 -left-4 bg-white p-3 rounded-xl shadow-lg">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">Live Class in Progress</span>
                </div>
              </div>
              
              <div className="absolute -top-4 -right-4 bg-white p-3 rounded-xl shadow-lg">
                <div className="text-sm font-medium text-blue-600">98% Engagement</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}