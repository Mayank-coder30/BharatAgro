import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { connectToDatabase } from '../../../lib/db';
import { ObjectId } from 'mongodb';

// GET - Get user's cart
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

    // In MongoDB, we use aggregate to join products and farmers
    const cartItems = await db.collection('carts').aggregate([
      { $match: { userId: userId } },
      {
        $lookup: {
          from: 'products',
          let: { cartProductId: '$productId' },
          pipeline: [
            { $match: { $expr: { $eq: [{ $toString: '$_id' }, { $toString: '$$cartProductId' }] } } }
          ],
          as: 'product'
        }
      },
      { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'users',
          let: { farmerId: '$product.farmerId' },
          pipeline: [
            { $match: { $expr: { $eq: [{ $toString: '$_id' }, { $toString: '$$farmerId' }] } } },
            { $project: { name: 1, location: 1 } }
          ],
          as: 'product.farmer'
        }
      },
      { $unwind: { path: '$product.farmer', preserveNullAndEmptyArrays: true } }
    ]).toArray();

    return NextResponse.json(cartItems, { status: 200 });
  } catch (error) {
    console.error('Error fetching cart:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    );
  }
}

// POST - Add item to cart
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
    const { productId, quantity } = body;

    if (!productId || !quantity) {
      return NextResponse.json(
        { error: 'Product ID and quantity are required' },
        { status: 400 }
      );
    }

    const db = await connectToDatabase();

    const product = await db.collection('products').findOne({ _id: new ObjectId(productId) });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (product.stockQuantity < quantity) {
      return NextResponse.json(
        { error: 'Not enough stock available' },
        { status: 400 }
      );
    }

    const existingCartItem = await db.collection('carts').findOne({
      userId,
      productId: productId
    });

    let cartItem;
    if (existingCartItem) {
      cartItem = await db.collection('carts').findOneAndUpdate(
        { _id: existingCartItem._id },
        { $inc: { quantity: parseInt(quantity) } },
        { returnDocument: 'after' }
      );
      cartItem = cartItem.value || cartItem; // depending on mongodb driver version
    } else {
      const newCartItem = {
        userId,
        productId: productId,
        quantity: parseInt(quantity),
        addedAt: new Date()
      };
      const result = await db.collection('carts').insertOne(newCartItem);
      cartItem = { ...newCartItem, _id: result.insertedId };
    }

    cartItem.product = product;

    return NextResponse.json(
      { message: 'Added to cart successfully', cartItem },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding to cart:', error);
    return NextResponse.json(
      { error: 'Failed to add to cart' },
      { status: 500 }
    );
  }
}

// DELETE - Remove item from cart
export async function DELETE(req) {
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
    const { searchParams } = new URL(req.url);
    const cartItemId = searchParams.get('id');

    if (!cartItemId) {
      return NextResponse.json({ error: 'Cart item ID required' }, { status: 400 });
    }

    const db = await connectToDatabase();

    const cartItem = await db.collection('carts').findOne({ _id: new ObjectId(cartItemId) });

    if (!cartItem || cartItem.userId !== userId) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    await db.collection('carts').deleteOne({ _id: new ObjectId(cartItemId) });

    return NextResponse.json(
      { message: 'Removed from cart successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error removing from cart:', error);
    return NextResponse.json(
      { error: 'Failed to remove from cart' },
      { status: 500 }
    );
  }
}

// PUT - Update cart item quantity
export async function PUT(req) {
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
    const { id, quantity } = body;

    if (!id || !quantity) {
      return NextResponse.json(
        { error: 'Cart item ID and quantity are required' },
        { status: 400 }
      );
    }

    const db = await connectToDatabase();

    const cartItem = await db.collection('carts').findOne({ _id: new ObjectId(id) });

    if (!cartItem || cartItem.userId !== userId) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    const product = await db.collection('products').findOne({ _id: new ObjectId(cartItem.productId) });

    if (product && product.stockQuantity < quantity) {
      return NextResponse.json(
        { error: 'Not enough stock available' },
        { status: 400 }
      );
    }

    const result = await db.collection('carts').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { quantity: parseInt(quantity) } },
      { returnDocument: 'after' }
    );

    const updatedCartItem = result.value || result;
    if (updatedCartItem) {
      updatedCartItem.product = product;
    }

    return NextResponse.json(
      { message: 'Cart updated successfully', cartItem: updatedCartItem },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating cart:', error);
    return NextResponse.json(
      { error: 'Failed to update cart' },
      { status: 500 }
    );
  }
}
