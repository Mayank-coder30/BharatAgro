import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { connectToDatabase } from '../../../lib/db';
import { ObjectId } from 'mongodb';

export async function GET(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token');

    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const verified = await jwtVerify(
      token.value,
      new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key')
    );

    const userId = verified.payload.id;
    const db = await connectToDatabase();

    const wishlistItems = await db.collection('wishlists').aggregate([
      { $match: { userId: userId } },
      {
        $lookup: {
          from: 'products',
          let: { productId: { $toObjectId: '$productId' } },
          pipeline: [
            { $match: { $expr: { $eq: ['$_id', '$$productId'] } } }
          ],
          as: 'product'
        }
      },
      { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } }
    ]).toArray();

    return NextResponse.json(wishlistItems.map(item => item.product).filter(Boolean), { status: 200 });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token');

    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const verified = await jwtVerify(
      token.value,
      new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key')
    );

    const userId = verified.payload.id;
    const body = await req.json();
    const { productId } = body;

    if (!productId) {
      return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
    }

    const db = await connectToDatabase();

    const existing = await db.collection('wishlists').findOne({ userId, productId });
    
    if (existing) {
      // Toggle off
      await db.collection('wishlists').deleteOne({ _id: existing._id });
      return NextResponse.json({ message: 'Removed from wishlist', action: 'removed' }, { status: 200 });
    } else {
      // Toggle on
      await db.collection('wishlists').insertOne({
        userId,
        productId,
        addedAt: new Date()
      });
      return NextResponse.json({ message: 'Added to wishlist', action: 'added' }, { status: 201 });
    }
  } catch (error) {
    console.error('Error toggling wishlist:', error);
    return NextResponse.json({ error: 'Failed to update wishlist' }, { status: 500 });
  }
}
