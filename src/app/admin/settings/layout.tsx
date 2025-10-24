import type { Metadata } from "next";
import "../../globals.css";
import Sidebar from "@/components/shared/Navbar-sidebar";

export const metadata: Metadata = {
  title: "Smart Classroom",
  description: "Smart Classroom Manager App",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="group/sidebar">
        <Sidebar />
      </div>

      {/* Main content area */}
      <main className="flex-1 p-6 transition-all duration-300 md:ml-20 group-hover/sidebar:md:ml-64">
        {children}
      </main>
    </div>
  );
}
