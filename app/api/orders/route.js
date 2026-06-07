import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { connectToDatabase } from '../../../lib/db';
import { ObjectId } from 'mongodb';
import { cookies } from 'next/headers';

// Create Order from Cart
export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value || cookieStore.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mayank');
    const userId = decoded.id || decoded.userId;

    const body = await request.json();
    const { deliveryAddress, deliveryPhone, notes } = body;

    const db = await connectToDatabase();

    // Get cart items with products
    const cartItems = await db.collection('carts').aggregate([
      { $match: { userId } },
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
      { $unwind: '$product' }
    ]).toArray();

    if (cartItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    // Calculate total
    const totalAmount = cartItems.reduce((sum, item) => {
      return sum + ((item.product.price || 0) * item.quantity);
    }, 0);

    // Create order
    const orderData = {
      userId,
      totalAmount,
      deliveryAddress: deliveryAddress || 'Not provided',
      deliveryPhone: deliveryPhone || '',
      notes: notes || '',
      status: 'PAYMENT_PENDING',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const orderResult = await db.collection('orders').insertOne(orderData);
    const orderId = orderResult.insertedId;

    // Create order items
    const orderItems = cartItems.map(item => ({
      orderId: orderId.toString(),
      productId: item.productId,
      quantity: item.quantity,
      price: item.product.price || 0,
      farmerId: item.product.farmerId
    }));

    if (orderItems.length > 0) {
        await db.collection('orderItems').insertMany(orderItems);
    }

    // Create initial order tracking
    await db.collection('orderTrackings').insertOne({
      orderId: orderId.toString(),
      status: 'PAYMENT_PENDING',
      description: 'Order created, awaiting payment',
      createdAt: new Date()
    });

    // Clear cart
    await db.collection('carts').deleteMany({ userId });

    return NextResponse.json({ 
      success: true, 
      orderId: orderId.toString(),
      totalAmount: totalAmount
    }, { status: 201 });

  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create order', details: error.message },
      { status: 500 }
    );
  }
}

// Get user's orders
export async function GET(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value || cookieStore.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mayank');
    const userId = decoded.id || decoded.userId;

    const db = await connectToDatabase();

    const orders = await db.collection('orders').aggregate([
      { $match: { userId } },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: 'orderItems',
          localField: '_id',
          foreignField: 'orderId',
          as: 'items'
        }
      },
      {
        $lookup: {
          from: 'orderTrackings',
          localField: '_id',
          foreignField: 'orderId',
          as: 'tracking'
        }
      }
    ]).toArray();

    return NextResponse.json(orders);

  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}
