// pages/index.js
import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { 
  ArrowRight, 
  CheckCircle, 
  BarChart3, 
  Users, 
  BookOpen, 
  Clock,
  Shield,
  Download,
  Sparkles,
  Calendar,
  Award
} from "lucide-react";

export default function Features() {
  const [currentFeature, setCurrentFeature] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      title: "Login yourself",
      description: "Secure, one-click access to your personalized classroom dashboard with multi-factor authentication.",
      icon: <Shield className="w-8 h-8" />,
      color: "blue"
    },
    {
      title: "Add your University Roll No and Name",
      description: "Quick registration process that automatically syncs with your university's database for accurate record keeping.",
      icon: <BookOpen className="w-8 h-8" />,
      color: "green"
    },
    {
      title: "Automatic Attendance Tracker",
      description: "Our AI-powered system automatically records attendance using facial recognition and geolocation technology.",
      icon: <Users className="w-8 h-8" />,
      color: "purple"
    },
    {
      title: "Happy Learning",
      description: "Access comprehensive analytics, performance tracking, and personalized learning recommendations.",
      icon: <BarChart3 className="w-8 h-8" />,
      color: "orange"
    }
  ];

  const stats = [
    { value: "95%", label: "Attendance Accuracy" },
    { value: "10K+", label: "Active Users" },
    { value: "50+", label: "Universities" },
    { value: "99.9%", label: "Uptime" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <Head>
        <title>SmartClassRoom Manager | Revolutionize Classroom Management</title>
        <meta
          name="description"
          content="Transform educational experiences with our AI-powered classroom management system for automated attendance and enhanced learning."
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="text-center mb-20">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            <span>Innovating Education Technology</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Transform Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Classroom Experience</span>
          </h1>
          
          <p className="text-xl text-gray-700 max-w-3xl mx-auto mb-10 leading-relaxed">
            Our cutting-edge platform automates attendance tracking, enhances student engagement, and provides valuable insights for educators—all in one seamless solution.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-4 px-8 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </Link>
            
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-semibold py-4 px-8 rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
            >
              Watch Demo
            </Link>
          </div>
        </section>

        {/* Stats Section */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white p-6 rounded-xl shadow-sm text-center">
              <p className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</p>
              <p className="text-gray-600">{stat.label}</p>
            </div>
          ))}
        </section>

        {/* Features Section */}
        <section className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-gray-700 max-w-2xl mx-auto">
              Our streamlined process makes classroom management effortless and efficient
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Feature Navigation */}
            <div className="lg:col-span-2 space-y-4">
              {features.map((feature, index) => (
                <div
                  key={index}
                  onClick={() => setCurrentFeature(index)}
                  className={`p-6 rounded-xl cursor-pointer transition-all duration-300 ${
                    currentFeature === index
                      ? `bg-${feature.color}-500 text-white shadow-lg`
                      : "bg-white text-gray-700 shadow-sm hover:shadow-md"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${
                      currentFeature === index ? "bg-white/20" : `bg-${feature.color}-100`
                    }`}>
                      {feature.icon}
                    </div>
                    <h3 className="text-lg font-semibold">{feature.title}</h3>
                  </div>
                  {currentFeature === index && (
                    <p className="mt-4 opacity-90">{feature.description}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Feature Visual */}
            <div className="lg:col-span-3 flex items-center justify-center">
              <div className="relative w-full max-w-lg">
                <div className="absolute -inset-4 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-2xl blur-lg opacity-20"></div>
                <div className="relative bg-white rounded-2xl p-2 shadow-xl">
                  <Image
                    src="/dashboard-pre.png"
                    alt="Feature demonstration"
                    width={600}
                    height={400}
                    className="rounded-lg w-full h-auto"
                  />
                </div>
                
                {/* Animated element */}
                <div className="absolute -bottom-4 -right-4 bg-white p-3 rounded-xl shadow-lg animate-bounce">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span className="text-sm font-medium">Active Now</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 md:p-12 text-white mb-20">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-8 text-center">Why Educators Love Us</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <Clock className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-2">Saves Time</h3>
                  <p className="opacity-90">Reduce administrative tasks by up to 70% with automated processes</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <Award className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-2">Improves Accuracy</h3>
                  <p className="opacity-90">Eliminate human error in attendance tracking and record keeping</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <BarChart3 className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-2">Data-Driven Insights</h3>
                  <p className="opacity-90">Access analytics and reports to improve teaching strategies</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <Download className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-2">Easy Export</h3>
                  <p className="opacity-90">Download attendance records and reports in multiple formats</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="text-center mb-20">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Ready to Transform Your Classroom?</h2>
          <p className="text-gray-700 max-w-2xl mx-auto mb-10">
            Join thousands of educators who are already benefiting from our innovative platform
          </p>
          
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-4 px-8 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
          >
            Start Free Trial
            <ArrowRight className="w-5 h-5" />
          </Link>
          
          <p className="text-gray-600 text-sm mt-4">No credit card required • 14-day free trial</p>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
              <p className="text-xl font-bold">SmartClassRoom Manager</p>
              <p className="text-gray-400 mt-2">© {new Date().getFullYear()} SIH. All Rights reserved.</p>
            </div>
            
            <div className="flex gap-6">
              <Link href="/privacy" className="text-gray-400 hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-gray-400 hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link href="/contact" className="text-gray-400 hover:text-white transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}