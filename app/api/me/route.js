import { headers, cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function GET(req) {
  try {
    // Get cookies from the request
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token');

    console.log('Auth check - Token exists:', !!token);

    if (!token || !token.value) {
      console.log('No token found');
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Verify JWT token
    let verified;
    try {
      verified = await jwtVerify(
        token.value,
        new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key')
      );
      console.log('Token verified for user:', verified.payload.id);
    } catch (verifyError) {
      console.error('Token verification failed:', verifyError.message);
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    // Fetch full user data from database
    try {
      const { connectToDatabase } = await import('../../../lib/db');
      const { ObjectId } = await import('mongodb');
      const db = await connectToDatabase();
      
      const user = await db.collection('users').findOne({ _id: new ObjectId(verified.payload.id) });

      if (!user) {
        console.log('User not found in database');
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      console.log('User data fetched successfully:', user.email);

      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      
      // Fetch related data
      const [farmer, buyer, products, orders, cartItems] = await Promise.all([
        db.collection('farmers').findOne({ userId: user._id }),
        db.collection('buyers').findOne({ userId: user._id }),
        db.collection('products').find({ farmerId: user._id }).sort({ createdAt: -1 }).limit(10).toArray(),
        db.collection('orders').find({ userId: user._id }).sort({ createdAt: -1 }).limit(10).toArray(),
        db.collection('carts').find({ userId: user._id }).toArray()
      ]);

      userWithoutPassword.farmer = farmer;
      userWithoutPassword.buyer = buyer;
      userWithoutPassword.products = products;
      userWithoutPassword.orders = orders;
      userWithoutPassword.cartItems = cartItems;

      return NextResponse.json(userWithoutPassword, { status: 200 });
    } catch (dbError) {
      console.error('Database error:', dbError);
      // If database fails, return basic user info from JWT
      return NextResponse.json({ 
        id: verified.payload.id,
        name: verified.payload.name,
        email: verified.payload.email,
        role: verified.payload.role
      }, { status: 200 });
    }
  } catch (err) {
    console.error('Auth error:', err);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
  }
}
