// src/app/approval/page.tsx
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { collection, getDocs, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/firebasemain";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CheckCircle, Clock, Mail, Shield, GraduationCap, BookOpen, Loader2, XCircle, User, Briefcase, School } from "lucide-react";
import { PendingUser } from "@/types/user";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ApprovalPage() {
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);

  useEffect(() => {
    const fetchPending = async () => {
      try {
        const snapshot = await getDocs(collection(db, "pendingUsers"));
        const users = snapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data() 
        } as PendingUser));
        setPendingUsers(users);
      } catch (error) {
        console.error("Error fetching pending users:", error);
        toast.error("Failed to load pending users");
      }
    };
    
    fetchPending();
    
    // Real-time updates
    const unsubscribe = onSnapshot(collection(db, "pendingUsers"), (snapshot) => {
      const users = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as PendingUser));
      setPendingUsers(users);
    }, (error) => {
      console.error("Error in real-time listener:", error);
      toast.error("Error listening for updates");
    });
    
    return () => unsubscribe();
  }, []);

  const handleApprove = async (user: PendingUser) => {
    setApprovingId(user.id);
    try {
      const res = await fetch("/api/approve-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          password: user.password,
          role: user.role,
          department: user.department,
          course: user.course,
          designation: user.designation,
          specialization: user.specialization,
          pendingId: user.id,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to approve user");
      }
      
      toast.success(`${user.email} approved successfully! Email notification sent.`);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Error approving user");
    } finally {
      setApprovingId(null);
    }
  };

  const handleReject = async (user: PendingUser, reason: string = "") => {
    setRejectingId(user.id);
    try {
      const res = await fetch("/api/approve-user", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pendingId: user.id,
          email: user.email,
          reason: reason,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to reject user");
      }
      
      toast.success(`User request rejected successfully.`);
      setRejectDialogOpen(false);
      setRejectReason("");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Error rejecting user");
    } finally {
      setRejectingId(null);
    }
  };

  const openRejectDialog = (user: PendingUser) => {
    setRejectingId(user.id);
    setRejectDialogOpen(true);
  };

  const closeRejectDialog = () => {
    setRejectDialogOpen(false);
    setRejectingId(null);
    setRejectReason("");
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin": return <Shield className="h-4 w-4" />;
      case "hod": return <User className="h-4 w-4" />;
      case "faculty": return <GraduationCap className="h-4 w-4" />;
      case "student": return <BookOpen className="h-4 w-4" />;
      default: return <User className="h-4 w-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin": return "bg-red-100 text-red-800";
      case "hod": return "bg-purple-100 text-purple-800";
      case "faculty": return "bg-blue-100 text-blue-800";
      case "student": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-100 rounded-lg">
            <CheckCircle className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Pending Approvals</h1>
            <p className="text-gray-600">Review and approve user access requests</p>
          </div>
        </div>

        {pendingUsers.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Clock className="h-12 w-12 text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">No pending requests</p>
              <p className="text-gray-400 text-sm">All requests have been processed</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {pendingUsers.map((user, index) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Mail className="h-5 w-5 text-blue-500" />
                          {user.email}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          Requested {user.createdAt?.toDate ? user.createdAt.toDate().toLocaleDateString() : 'recently'}
                        </CardDescription>
                      </div>
                      <Badge 
                        variant="secondary" 
                        className={`flex items-center gap-1 ${getRoleColor(user.role)}`}
                      >
                        {getRoleIcon(user.role)}
                        {user.role.toUpperCase()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Role:</span>
                        <span className="font-medium capitalize">{user.role}</span>
                      </div>
                      
                      {user.department && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Department:</span>
                          <span className="font-medium">{user.department}</span>
                        </div>
                      )}
                      
                      {user.course && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Course:</span>
                          <span className="font-medium">{user.course}</span>
                        </div>
                      )}
                      
                      {user.designation && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Designation:</span>
                          <span className="font-medium">{user.designation}</span>
                        </div>
                      )}
                      
                      {user.specialization && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Specialization:</span>
                          <span className="font-medium">{user.specialization}</span>
                        </div>
                      )}
                      
                      <div className="flex gap-2 mt-4">
                        <Button 
                          onClick={() => handleApprove(user)}
                          className="flex-1"
                          disabled={approvingId === user.id || rejectingId === user.id}
                        >
                          {approvingId === user.id ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Approve
                            </>
                          )}
                        </Button>
                        
                        <Button 
                          onClick={() => openRejectDialog(user)}
                          variant="outline"
                          className="flex-1"
                          disabled={approvingId === user.id || rejectingId === user.id}
                        >
                          {rejectingId === user.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Reject Dialog */}
        <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject User Request</DialogTitle>
              <DialogDescription>
                Are you sure you want to reject this user request? You can provide a reason below.
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="reason">Reason (optional)</Label>
                <Input
                  id="reason"
                  placeholder="Enter reason for rejection"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={closeRejectDialog}>
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => {
                  if (rejectingId) {
                    const user = pendingUsers.find(u => u.id === rejectingId);
                    if (user) {
                      handleReject(user, rejectReason);
                    }
                  }
                }}
                disabled={!rejectingId}
              >
                {rejectingId ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  "Reject Request"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </motion.div>
    </div>
  );
}