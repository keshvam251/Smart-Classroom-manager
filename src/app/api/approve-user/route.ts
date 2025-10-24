// src/app/api/approve-user/route.ts
import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";
import nodemailer from "nodemailer";

// Create reusable transporter object using the default SMTP transport
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: parseInt(process.env.EMAIL_SERVER_PORT || "587"),
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

export async function POST(req: Request) {
  try {
    const { email, password, role, department, course, designation, specialization, pendingId } = await req.json();

    // Validate required fields
    if (!email || !password || !role || !pendingId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 1️⃣ Create user in Firebase Auth (server-side)
    const userRecord = await adminAuth.createUser({
      email,
      password,
      emailVerified: true,
    });

    // 2️⃣ Add user to Firestore (using adminDb)
    const userData: any = {
      uid: userRecord.uid,
      email: userRecord.email,
      role,
      status: "active",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    // Add optional fields if they exist
    if (department) userData.department = department;
    if (course) userData.course = course;
    if (designation) userData.designation = designation;
    if (specialization) userData.specialization = specialization;

    await adminDb.collection("users").doc(userRecord.uid).set(userData);

    // 3️⃣ Remove from pendingUsers
    await adminDb.collection("pendingUsers").doc(pendingId).delete();

    // 4️⃣ Send approval email
    try {
      const emailHtml = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Account Approved</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              margin: 0;
              padding: 0;
              background-color: #f7f9fc;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              background-color: #ffffff;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              padding: 30px 20px;
              text-align: center;
              color: white;
            }
            .content {
              padding: 30px;
              color: #434343;
              line-height: 1.6;
            }
            .button {
              display: inline-block;
              padding: 12px 24px;
              background-color: #667eea;
              color: white;
              text-decoration: none;
              border-radius: 5px;
              font-weight: bold;
              margin: 20px 0;
            }
            .footer {
              background-color: #f5f7f9;
              padding: 20px;
              text-align: center;
              font-size: 12px;
              color: #6c757d;
            }
            .credentials {
              background-color: #f8f9fa;
              padding: 15px;
              border-radius: 5px;
              margin: 20px 0;
              border-left: 4px solid #667eea;
            }
            .logo {
              font-size: 24px;
              font-weight: bold;
              margin-bottom: 10px;
              color: #fff;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">College Portal</div>
              <h1>Your Account Has Been Approved!</h1>
            </div>
            <div class="content">
              <h2>Welcome to Our Platform!</h2>
              <p>Your account request has been reviewed and approved by our administration team. You can now sign in to access the platform.</p>
              
              <div class="credentials">
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Password:</strong> The password you provided during registration</p>
                <p><strong>Role:</strong> ${role.charAt(0).toUpperCase() + role.slice(1)}</p>
                ${department ? `<p><strong>Department:</strong> ${department}</p>` : ''}
                ${course ? `<p><strong>Course:</strong> ${course}</p>` : ''}
                ${designation ? `<p><strong>Designation:</strong> ${designation}</p>` : ''}
                ${specialization ? `<p><strong>Specialization:</strong> ${specialization}</p>` : ''}
              </div>
              
              <p>Use the button below to sign in to your account:</p>
              <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/login" class="button">Sign In Now</a>
              
              <p><strong>Note:</strong> For security reasons, we recommend changing your password after first login.</p>
              
              <p>If you have any questions or need assistance, please contact our support team.</p>
              <p>Best regards,<br>The Administration Team</p>
            </div>
            <div class="footer">
              <p>This is an automated message. Please do not reply to this email.</p>
              <p>© ${new Date().getFullYear()} College Management System. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: email,
        subject: 'Your Account Has Been Approved - College Management System',
        html: emailHtml,
      });
      
      console.log(`Approval email sent to ${email}`);
    } catch (emailError) {
      console.error("Failed to send approval email:", emailError);
      // Don't fail the whole request if email fails
    }

    return NextResponse.json({ success: true, uid: userRecord.uid });
  } catch (error: any) {
    console.error("Approve user error:", error);
    
    // Handle specific Firebase Auth errors
    if (error.code === 'auth/email-already-exists') {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }
    
    if (error.code === 'auth/invalid-email') {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }
    
    if (error.code === 'auth/weak-password') {
      return NextResponse.json(
        { error: "Password is too weak" },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

// Add reject user endpoint
export async function DELETE(req: Request) {
  try {
    const { pendingId, email, reason } = await req.json();

    if (!pendingId) {
      return NextResponse.json(
        { error: "Pending user ID is required" },
        { status: 400 }
      );
    }

    // Remove from pendingUsers
    await adminDb.collection("pendingUsers").doc(pendingId).delete();

    // Send rejection email if email is provided
    if (email) {
      try {
        const emailHtml = `
          <!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Account Request Denied</title>
            <style>
              body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f7f9fc; }
              .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
              .header { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%); padding: 30px 20px; text-align: center; color: white; }
              .content { padding: 30px; color: #434343; line-height: 1.6; }
              .footer { background-color: #f5f7f9; padding: 20px; text-align: center; font-size: 12px; color: #6c757d; }
              .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; color: #fff; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <div class="logo">College Portal</div>
                <h1>Account Request Not Approved</h1>
              </div>
              <div class="content">
                <h2>Thank You for Your Interest</h2>
                <p>We regret to inform you that your account request has not been approved at this time.</p>
                
                ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : '<p>Please contact the administration for more information.</p>'}
                
                <p>If you believe this is an error or would like to request reconsideration, please contact our support team.</p>
                <p>Best regards,<br>The Administration Team</p>
              </div>
              <div class="footer">
                <p>This is an automated message. Please do not reply to this email.</p>
                <p>© ${new Date().getFullYear()} College Management System. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `;

        await transporter.sendMail({
          from: process.env.EMAIL_FROM,
          to: email,
          subject: 'Account Request Status - College Management System',
          html: emailHtml,
        });
        
        console.log(`Rejection email sent to ${email}`);
      } catch (emailError) {
        console.error("Failed to send rejection email:", emailError);
      }
    }

    return NextResponse.json({ success: true, message: "User request rejected" });
  } catch (error: any) {
    console.error("Reject user error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}