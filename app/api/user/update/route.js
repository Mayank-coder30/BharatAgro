import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { jwtVerify } from 'jose';
import { connectToDatabase } from '../../../../lib/db';
import { ObjectId } from 'mongodb';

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
  let cookieHeader = '';
  if (typeof h.forEach === 'function') {
    h.forEach((v, k) => {
      if (String(k).toLowerCase() === 'cookie') cookieHeader = v;
    });
  }
  return cookieHeader;
}

export async function PUT(req) {
  try {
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
    if (!tokenValue) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const verified = await jwtVerify(
      tokenValue,
      new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key')
    );

    const body = await req.json();
    const { name, email, phone, location, farmName, address } = body;

    const db = await connectToDatabase();
    const userId = new ObjectId(verified.payload.id);

    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (phone) updateData.phone = phone;
    if (location) updateData.location = location;

    if (email) {
      const existingUser = await db.collection('users').findOne({ email, _id: { $ne: userId } });
      if (existingUser) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
      }
    }

    await db.collection('users').updateOne(
      { _id: userId },
      { $set: updateData }
    );

    if (verified.payload.role === 'FARMER') {
        if (farmName) {
            await db.collection('farmers').updateOne(
            { userId: verified.payload.id },
            { $set: { farmName: farmName } }
            );
        }
    } else if (verified.payload.role === 'BUYER' && address) {
      await db.collection('buyers').updateOne(
        { userId: verified.payload.id },
        { $set: { address } }
      );
    }

    const user = await db.collection('users').findOne({ _id: userId });
    const farmer = await db.collection('farmers').findOne({ userId: verified.payload.id });
    const buyer = await db.collection('buyers').findOne({ userId: verified.payload.id });

    const { password, ...userWithoutPassword } = user;
    userWithoutPassword.farmer = farmer;
    userWithoutPassword.buyer = buyer;

    return NextResponse.json(userWithoutPassword, { status: 200 });

  } catch (error) {
    console.error('Update error:', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
