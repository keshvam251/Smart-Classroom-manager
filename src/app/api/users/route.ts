// app/api/users/route.ts
import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";

export async function GET(req: NextRequest) {
  try {
    console.log("Fetching users from Firestore...");

    // Get all users from Firestore
    const usersSnapshot = await adminDb.collection("users").get();
    
    const users = usersSnapshot.docs.map(doc => {
      const data = doc.data();
      
      // Handle Firestore timestamps properly
      const createdAt = data.createdAt ? 
        (data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt)) : 
        new Date();
      
      const updatedAt = data.updatedAt ? 
        (data.updatedAt.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)) : 
        new Date();

      const hodSince = data.hodSince ? 
        (data.hodSince.toDate ? data.hodSince.toDate() : new Date(data.hodSince)) : 
        undefined;

      return {
        uid: doc.id,
        email: data.email || '',
        displayName: data.displayName || data.email || 'Unknown User',
        photoURL: data.photoURL || '',
        role: data.role || 'student',
        department: data.department || '',
        designation: data.designation || '',
        createdAt: createdAt,
        updatedAt: updatedAt,
        status: data.status || 'active',
        employeeId: data.employeeId || '',
        specialization: data.specialization || '',
        qualifications: data.qualifications || [],
        experienceYears: data.experienceYears || 0,
        teachingLoad: data.teachingLoad || { maxHoursPerWeek: 0, currentHours: 0 },
        officeRoom: data.officeRoom || '',
        contactNumber: data.contactNumber || '',
        leaveBalance: data.leaveBalance || 0,
        timetablePreferences: data.timetablePreferences || [],
        hodSince: hodSince,
        managingPrograms: data.managingPrograms || [],
        approvalPending: data.approvalPending || 0,
        rollNumber: data.rollNumber || '',
        enrollmentYear: data.enrollmentYear || 0,
        programLevel: data.programLevel || '',
        course: data.course || '',
        currentSemester: data.currentSemester || 0,
        batch: data.batch || '',
        section: data.section || '',
        electives: data.electives || [],
        guardianContact: data.guardianContact || '',
        studentStatus: data.studentStatus || 'regular',
        attendence: data.attendence || 0,
        superAdmin: data.superAdmin || false,
        managedDepartments: data.managedDepartments || []
      };
    });

    console.log(`Successfully fetched ${users.length} users`);
    return NextResponse.json({ users });
  } catch (error: any) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to fetch users" 
    }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { uid, ...updates } = await req.json();

    if (!uid) {
      return NextResponse.json({ 
        error: 'Missing required field: uid is required' 
      }, { status: 400 });
    }

    console.log(`Updating user ${uid} with data:`, updates);

    // Prepare update data
    const updateData: any = {
      ...updates,
      updatedAt: FieldValue.serverTimestamp()
    };

    // Handle nested objects and arrays properly
    if (updates.teachingLoad) {
      updateData.teachingLoad = updates.teachingLoad;
    }

    if (updates.qualifications) {
      updateData.qualifications = Array.isArray(updates.qualifications) 
        ? updates.qualifications 
        : [updates.qualifications];
    }

    if (updates.timetablePreferences) {
      updateData.timetablePreferences = Array.isArray(updates.timetablePreferences) 
        ? updates.timetablePreferences 
        : [updates.timetablePreferences];
    }

    if (updates.managingPrograms) {
      updateData.managingPrograms = Array.isArray(updates.managingPrograms) 
        ? updates.managingPrograms 
        : [updates.managingPrograms];
    }

    if (updates.electives) {
      updateData.electives = Array.isArray(updates.electives) 
        ? updates.electives 
        : [updates.electives];
    }

    if (updates.managedDepartments) {
      updateData.managedDepartments = Array.isArray(updates.managedDepartments) 
        ? updates.managedDepartments 
        : [updates.managedDepartments];
    }

    // Update user in Firestore
    await adminDb.collection("users").doc(uid).update(updateData);

    console.log(`Successfully updated user ${uid}`);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error updating user:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to update user" 
    }, { status: 500 });
  }
}