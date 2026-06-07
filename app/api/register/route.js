import { NextResponse } from "next/server";
import { createUser } from "../../../lib/auth";
import jwt from "jsonwebtoken";
import { connectToDatabase } from "../../../lib/db";

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, password, phone, location, role } = body;

    console.log('Registration attempt:', { email, role });

    if (!name || !email || !password || !phone || !location || !role) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const db = await connectToDatabase();

    const existingUser = await db.collection('users').findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: "User already exists with this email" }, { status: 400 });
    }

    // Convert role to uppercase to match the Role enum
    const userRole = role.toUpperCase();
    if (!['FARMER', 'BUYER', 'ADMIN'].includes(userRole)) {
      return NextResponse.json({ error: "Invalid role specified" }, { status: 400 });
    }

    const user = await createUser({ name, email, password, phone, location, role: userRole });

    console.log('User created:', user._id);

    // Create related farmer/buyer record
    if (userRole === "FARMER") {
      await db.collection('farmers').insertOne({
        userId: user._id,
        farmName: `${name}'s Farm`,
        rating: 0,
        totalSales: 0
      });
    } else if (userRole === "BUYER") {
      await db.collection('buyers').insertOne({
        userId: user._id,
        address: location
      });
    }

    // Create JWT token
    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: userRole,
        email: user.email,
        name: user.name
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: "7d" }
    );

    console.log('Token created for new user');

    // Create response
    const response = NextResponse.json(
      {
        success: true,
        message: "Registration successful",
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: userRole
        },
        redirectTo: `/dashboard/${userRole.toLowerCase()}`
      },
      { status: 201 }
    );

    // Set cookie on response
    response.cookies.set({
      name: 'auth_token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7 // 7 days
    });

    console.log('Cookie set for new user');

    return response;

  } catch (error) {
    console.error("Registration Error:", error);
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 400 }
      );
    }

    if (error.code === 'P1001') {
      return NextResponse.json(
        { error: "Cannot connect to database. Make sure MySQL is running." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        error: "Registration failed. Please try again.",
        details: process.env.NODE_ENV === "development" ? error.message : undefined
      },
      { status: 500 }
    );
  }
}
