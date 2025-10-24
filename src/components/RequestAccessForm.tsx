// components/RequestAccessForm.tsx
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/firebasemain";
import { Mail, Key, Building, ArrowRight, BookOpen, GraduationCap, User, Shield } from "lucide-react";
import { toast } from "sonner";
import { useCourses } from "@/hooks/useCourses";
import { useDepartments } from "@/hooks/useDepartment";
import { useSubjects } from "@/hooks/useSubjects";

interface RequestAccessFormProps {
  onSuccess?: () => void;
}

export default function RequestAccessForm({ onSuccess }: RequestAccessFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "hod" | "faculty" | "student">("student");
  const [department, setDepartment] = useState("");
  const [course, setCourse] = useState("");
  const [designation, setDesignation] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch data from Firestore
  const { courses, loading: coursesLoading } = useCourses();
  const { departments, loading: deptsLoading } = useDepartments();
  const { subjects, loading: subjectsLoading } = useSubjects();

  // Filter departments based on role
  const availableDepartments = departments.filter(dept => {
    if (role === "admin") return true;
    return true; // For other roles, show all departments
  });

  // Filter courses based on selected department
  const availableCourses = courses.filter(courseItem => {
    if (!department) return true;
    const dept = departments.find(d => d.dept_name === department);
    return dept && dept.course_id === courseItem.course_id;
  });

  // Filter subjects based on selected department
  const availableSubjects = subjects.filter(subject => {
    if (!department) return true;
    const dept = departments.find(d => d.dept_name === department);
    return dept && subject.department_ids.includes(dept.department_id);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Validate required fields based on role
    if (!email || !password || !role) {
      toast.error("Please fill all required fields");
      setLoading(false);
      return;
    }

    if ((role === "hod" || role === "faculty" || role === "student") && !department) {
      toast.error("Please select a department");
      setLoading(false);
      return;
    }

    if (role === "student" && !course) {
      toast.error("Please select a course");
      setLoading(false);
      return;
    }

    try {
      await addDoc(collection(db, "pendingUsers"), {
        email,
        password,
        role,
        department: role !== "admin" ? department : null,
        course: role === "student" ? course : null,
        designation: role === "faculty" || role === "hod" ? designation : null,
        specialization: role === "faculty" || role === "hod" ? specialization : null,
        createdAt: serverTimestamp(),
        status: "pending",
      });
      
      toast.success("Request submitted! Wait for admin approval.");
      setEmail("");
      setPassword("");
      setRole("student");
      setDepartment("");
      setCourse("");
      setDesignation("");
      setSpecialization("");
      
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit request");
    }

    setLoading(false);
  };

  const roles = [
    { value: "student", label: "Student", icon: <BookOpen className="h-4 w-4" /> },
    { value: "admin", label: "Admin", icon: <Shield className="h-4 w-4" /> },
    { value: "hod", label: "Head of Department", icon: <User className="h-4 w-4" /> },
    { value: "faculty", label: "Faculty", icon: <GraduationCap className="h-4 w-4" /> },
  ];

  const designations = [
    "Professor",
    "Associate Professor",
    "Assistant Professor",
    "HOD",
    "Dean",
    "Lecturer",
    "Visiting Faculty"
  ];

  return (
    <motion.form
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="relative">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
          <Mail className="h-5 w-5" />
        </div>
        <input
          id="email-request"
          name="email"
          type="email"
          required
          placeholder="Your Email"
          className="w-full pl-10 pr-4 py-3 bg-gray-100 border border-transparent rounded-lg focus:outline-none focus:bg-white focus:border-gray-300 focus:ring-2 focus:ring-blue-500 transition-colors"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      
      <div className="relative">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
          <Key className="h-5 w-5" />
        </div>
        <input
          id="password-request"
          name="password"
          type="password"
          required
          placeholder="Your Password"
          className="w-full pl-10 pr-4 py-3 bg-gray-100 border border-transparent rounded-lg focus:outline-none focus:bg-white focus:border-gray-300 focus:ring-2 focus:ring-blue-500 transition-colors"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      
      <div className="relative">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
          <User className="h-5 w-5" />
        </div>
        <select
          id="role-select"
          name="role"
          className="w-full pl-10 pr-10 py-3 bg-gray-100 border border-transparent rounded-lg focus:outline-none focus:bg-white focus:border-gray-300 focus:ring-2 focus:ring-blue-500 appearance-none"
          value={role}
          onChange={(e) => setRole(e.target.value as any)}
        >
          {roles.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center px-2 text-gray-400 pointer-events-none">
          <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd"></path>
          </svg>
        </div>
      </div>
      
      {(role === "hod" || role === "faculty" || role === "student") && (
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
            <Building className="h-5 w-5" />
          </div>
          <select
            id="department"
            name="department"
            required
            className="w-full pl-10 pr-10 py-3 bg-gray-100 border border-transparent rounded-lg focus:outline-none focus:bg-white focus:border-gray-300 focus:ring-2 focus:ring-blue-500 appearance-none"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setCourse(""); // Reset course when department changes
            }}
            disabled={deptsLoading}
          >
            <option value="">Select Department</option>
            {availableDepartments.map((dept) => (
              <option key={dept.department_id} value={dept.dept_name}>
                {dept.dept_name}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center px-2 text-gray-400 pointer-events-none">
            <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
              <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd"></path>
            </svg>
          </div>
        </div>
      )}
      
      {role === "student" && department && (
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
            <BookOpen className="h-5 w-5" />
          </div>
          <select
            id="course"
            name="course"
            required
            className="w-full pl-10 pr-10 py-3 bg-gray-100 border border-transparent rounded-lg focus:outline-none focus:bg-white focus:border-gray-300 focus:ring-2 focus:ring-blue-500 appearance-none"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            disabled={coursesLoading}
          >
            <option value="">Select Course</option>
            {availableCourses.map((courseItem) => (
              <option key={courseItem.course_id} value={courseItem.course_name}>
                {courseItem.course_name}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center px-2 text-gray-400 pointer-events-none">
            <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
              <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd"></path>
            </svg>
          </div>
        </div>
      )}
      
      {(role === "faculty" || role === "hod") && (
        <>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
              <User className="h-5 w-5" />
            </div>
            <select
              id="designation"
              name="designation"
              className="w-full pl-10 pr-10 py-3 bg-gray-100 border border-transparent rounded-lg focus:outline-none focus:bg-white focus:border-gray-300 focus:ring-2 focus:ring-blue-500 appearance-none"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
            >
              <option value="">Select Designation</option>
              {designations.map((desig) => (
                <option key={desig} value={desig}>{desig}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center px-2 text-gray-400 pointer-events-none">
              <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd"></path>
              </svg>
            </div>
          </div>
          
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
              <GraduationCap className="h-5 w-5" />
            </div>
            <select
              id="specialization"
              name="specialization"
              className="w-full pl-10 pr-10 py-3 bg-gray-100 border border-transparent rounded-lg focus:outline-none focus:bg-white focus:border-gray-300 focus:ring-2 focus:ring-blue-500 appearance-none"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              disabled={subjectsLoading}
            >
              <option value="">Select Specialization</option>
              {availableSubjects.map((subject) => (
                <option key={subject.subject_id} value={subject.subject_name}>
                  {subject.subject_name}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center px-2 text-gray-400 pointer-events-none">
              <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd"></path>
              </svg>
            </div>
          </div>
        </>
      )}
      
      <button
        type="submit"
        disabled={loading || deptsLoading || coursesLoading || subjectsLoading}
        className="w-full py-3 px-4 rounded-lg text-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 flex items-center justify-center space-x-2"
      >
        {loading ? (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
            Submitting...
          </div>
        ) : (
          <>
            <ArrowRight className="h-5 w-5" />
            <span>Submit Request</span>
          </>
        )}
      </button>
    </motion.form>
  );
}