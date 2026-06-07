import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { jwtVerify } from 'jose';

function parseCookieHeader(h) {
  if (!h) return null;
  if (typeof h.get === 'function') return h.get('cookie') || '';
  if (typeof h === 'string') return h;
  if (h.cookie) return h.cookie;
  if (typeof h.entries === 'function') {
    for (const [k, v] of h.entries()) {
      if (String(k).toLowerCase() === 'cookie') return v;
    }
  }
  return '';
}

export async function POST(req) {
  try {
    // Verify authentication
    const h = headers();
    const cookieHeader = parseCookieHeader(h);
    if (!cookieHeader) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const match = cookieHeader.split(';').map(s => s.trim()).find(c => c.startsWith('auth_token='));
    if (!match) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const tokenValue = decodeURIComponent(match.split('=')[1]);
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'mayank');
    const verified = await jwtVerify(tokenValue, secret);

    // Only farmers can update order status
    if (verified.payload.role !== 'FARMER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Get request body
    const body = await req.json();
    const { orderId, status } = body;

    if (!orderId || !status) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'processing', 'dispatched', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // Import Database
    const { connectToDatabase } = await import('../../../../lib/db');
    const { ObjectId } = await import('mongodb');
    const db = await connectToDatabase();

    // Update order status
    const orderResult = await db.collection('orders').findOneAndUpdate(
      { _id: new ObjectId(orderId) },
      { $set: { status, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );

    const order = orderResult.value || orderResult;

    return NextResponse.json({
      success: true,
      message: 'Order status updated successfully',
      order: {
        id: order._id ? order._id.toString() : orderId,
        status: order.status
      }
    });

  } catch (error) {
    console.error('Update order status error:', error);
    return NextResponse.json(
      { error: 'Failed to update order status' },
      { status: 500 }
    );
  }
}
