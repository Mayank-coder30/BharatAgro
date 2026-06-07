import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { connectToDatabase } from '../../../../lib/db';
import { ObjectId } from 'mongodb';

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

    const body = await req.json();
    const { amount, paymentMethod, cartItems } = body;

    if (!amount || !paymentMethod) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const db = await connectToDatabase();
    const userId = verified.payload.id;

    let items = cartItems;
    if (!items || items.length === 0) {
      items = await db.collection('carts').find({ userId }).toArray();
      // Attach products to items for price lookup if needed
      for (let item of items) {
          const product = await db.collection('products').findOne({ _id: new ObjectId(item.productId) });
          item.product = product;
      }
    }

    const orderData = {
      userId,
      totalAmount: parseFloat(amount),
      status: 'pending',
      paymentMethod,
      paymentStatus: 'completed',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const orderResult = await db.collection('orders').insertOne(orderData);
    const newOrderId = orderResult.insertedId;

    if (items && items.length > 0) {
      const orderItemsToInsert = items.map(item => ({
        orderId: newOrderId.toString(),
        productId: item.productId || (item.product ? item.product._id.toString() : null),
        quantity: item.quantity,
        price: item.product?.price || item.price || 0
      }));

      await db.collection('orderItems').insertMany(orderItemsToInsert);

      // Clear cart
      await db.collection('carts').deleteMany({ userId });
    }

    return NextResponse.json({
      success: true,
      message: 'Order created successfully',
      order: {
        id: newOrderId.toString(),
        totalAmount: orderData.totalAmount,
        status: orderData.status
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
