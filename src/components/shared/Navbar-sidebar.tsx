"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Users,
  ClipboardList,
  BarChart3,
  Settings,
  Menu,
  Building2,
} from "lucide-react"; // 👈 Imported extra icons
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DialogTitle } from "@radix-ui/react-dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface SidebarItem {
  href: string;
  label: string;
  icon?: React.ReactNode;
}

const sidebarItems: SidebarItem[] = [
   { href: "/admin/settings/courses", label: "Courses", icon: <BookOpen size={22} /> },
  { href: "/admin/settings/department", label: "Department", icon: <Building2 size={22} /> },
  { href: "/admin/settings/users", label: "Users", icon: <Users size={22} /> },
  { href: "/admin/settings/subjects", label: "Subjects", icon: <GraduationCap size={22} /> },  
];

export const Sidebar = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile Sidebar */}
      <div className="md:hidden p-2">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button className="p-2 rounded-md border shadow-sm bg-white">
              <Menu size={26} />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            {/* Required DialogTitle (hidden) */}
            <DialogTitle asChild>
              <VisuallyHidden>Mobile Navigation</VisuallyHidden>
            </DialogTitle>

            {/* Mobile Nav */}
            <nav className="flex flex-col p-4 gap-2">
              {sidebarItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 font-medium transition-colors hover:bg-blue-600 hover:text-white cursor-pointer"
                >
                  <div className="p-2 bg-blue-100 rounded-md flex items-center justify-center">
                    {item.icon}
                  </div>
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "group hidden md:flex fixed top-0 left-0 h-screen w-20 hover:w-64 bg-white shadow-lg border-r flex-col transition-all duration-300 z-50"
        )}
      >
        {/* Logo / Title */}
        <div className="p-3 border-b flex items-center justify-start gap-2">
          <div className="p-2 bg-blue-100 ml-1.5 rounded-full flex items-center justify-center">
            <Settings size={28} className="text-blue-600" />
          </div>
          <h1
            className={cn(
              "text-lg font-bold text-gray-700 whitespace-nowrap overflow-hidden transition-all duration-300 ml-2",
              "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100 "
            )}
          >
            Settings
          </h1>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 overflow-y-auto p-2">
          <div className="flex flex-col gap-1">
            {sidebarItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center py-1 justify-center group-hover:flex-row group-hover:justify-start group-hover:px-3 group-hover:py-3.5 rounded-md text-gray-700 font-medium transition-colors cursor-pointer",
                  "hover:bg-blue-600 hover:text-white"
                )}
              >
                <div className="p-2 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  {item.icon}
                </div>
                <span
                  className={cn(
                    "whitespace-nowrap transition-all duration-200 origin-left",
                    "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100 group-hover:ml-2"
                  )}
                >
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
