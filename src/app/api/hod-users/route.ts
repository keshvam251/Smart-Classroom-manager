// app/api/hod-users/route.ts
import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/firebaseAdmin";

export async function GET(req: NextRequest) {
  try {
    console.log("Fetching HOD users from Firestore...");

    // Get all users with role 'hod' from Firestore
    const usersSnapshot = await adminDb.collection("users")
      .where("role", "==", "hod")
      .get();
    
    const users = usersSnapshot.docs.map(doc => {
      const data = doc.data();
      
      // Handle Firestore timestamps properly
      const createdAt = data.createdAt ? 
        (typeof data.createdAt === 'object' && 'toDate' in data.createdAt ? data.createdAt.toDate() : new Date(data.createdAt)) : 
        new Date();
      
      const updatedAt = data.updatedAt ? 
        (typeof data.updatedAt === 'object' && 'toDate' in data.updatedAt ? data.updatedAt.toDate() : new Date(data.updatedAt)) : 
        new Date();

      return {
        uid: doc.id,
        email: data.email || '',
        displayName: data.displayName || data.email || 'Unknown User',
        photoURL: data.photoURL || '',
        role: data.role || 'hod',
        department: data.department || '',
        createdAt: createdAt,
        updatedAt: updatedAt,
        status: data.status || 'active'
      };
    });

    console.log(`Successfully fetched ${users.length} HOD users`);
    return NextResponse.json({ users });
  } catch (error: any) {
    console.error("Error fetching HOD users:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to fetch HOD users" 
    }, { status: 500 });
  }
}