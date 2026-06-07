import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { connectToDatabase } from '../../../lib/db';
import { ObjectId } from 'mongodb';



// GET all products (for buyers) or farmer's products
export async function GET(req) {
  try {
    const db = await connectToDatabase();

    // Get user from token
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token');

    let userId = null;
    if (token) {
      try {
        const verified = await jwtVerify(
          token.value,
          new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key')
        );
        userId = verified.payload.id;
      } catch (e) {
        console.error('Token verification failed');
      }
    }

    // Get query params
    const { searchParams } = new URL(req.url);
    const myProducts = searchParams.get('mine');

    let products;

    if (myProducts === 'true' && userId) {
      // Get only user's products
      products = await db.collection('products').find({ farmerId: userId }).sort({ createdAt: -1 }).toArray();
    } else {
      // Get all available products
      products = await db.collection('products').find({ isAvailable: true }).sort({ createdAt: -1 }).toArray();
    }

    // Add farmer info
    const productsWithPrices = await Promise.all(products.map(async (item) => {
      const farmer = await db.collection('farmers').findOne({ userId: item.farmerId });
      const user = await db.collection('users').findOne({ _id: new ObjectId(item.farmerId) });

      return {
        ...item,
        currentPrice: item.price,
        farmer: {
          name: user?.name,
          email: user?.email,
          location: user?.location,
          farmName: farmer?.farmName,
          rating: farmer?.rating
        }
      };
    }));

    return NextResponse.json(productsWithPrices, { status: 200 });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

// POST - Create new product (farmers only)
export async function POST(req) {
  try {
    // Verify authentication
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
    const userRole = verified.payload.role;

    if (userRole !== 'FARMER') {
      return NextResponse.json({ error: 'Only farmers can add products' }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, price, stockQuantity, category } = body;

    if (!name || !price || !stockQuantity) {
      return NextResponse.json(
        { error: 'Name, price, and stock quantity are required' },
        { status: 400 }
      );
    }

    const db = await connectToDatabase();

    const createdAt = new Date();

    const product = {
      farmerId: userId,
      name,
      description: description || '',
      price: parseFloat(price),
      currentPrice: parseFloat(price), // Same as price
      stockQuantity: parseInt(stockQuantity),
      isAvailable: true,
      category: category || '',
      createdAt
    };

    const result = await db.collection('products').insertOne(product);
    product._id = result.insertedId;

    return NextResponse.json(
      { message: 'Product created successfully', product },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}

// DELETE - Delete product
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
    const productId = searchParams.get('id');

    if (!productId) {
      return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
    }

    const { connectToDatabase } = await import('../../../lib/db');
    const { ObjectId } = await import('mongodb');
    const db = await connectToDatabase();

    // Check if product belongs to user
    const product = await db.collection('products').findOne({ _id: new ObjectId(productId) });

    if (!product || product.farmerId !== userId) {
      return NextResponse.json(
        { error: 'Product not found or unauthorized' },
        { status: 404 }
      );
    }

    await db.collection('products').deleteOne({ _id: new ObjectId(productId) });

    return NextResponse.json(
      { message: 'Product deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}

// PUT - Update product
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
    const { id, name, description, price, stockQuantity, isAvailable } = body;

    if (!id) {
      return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
    }

    const { connectToDatabase } = await import('../../../lib/db');
    const { ObjectId } = await import('mongodb');
    const db = await connectToDatabase();

    // Check if product belongs to user
    const product = await db.collection('products').findOne({ _id: new ObjectId(id) });

    if (!product || product.farmerId !== userId) {
      return NextResponse.json(
        { error: 'Product not found or unauthorized' },
        { status: 404 }
      );
    }

    const updateData = {
      name: name || product.name,
      description: description !== undefined ? description : product.description,
      price: price ? parseFloat(price) : product.price,
      currentPrice: price ? parseFloat(price) : product.price,
      stockQuantity: stockQuantity ? parseInt(stockQuantity) : product.stockQuantity,
      isAvailable: isAvailable !== undefined ? isAvailable : product.isAvailable
    };

    const result = await db.collection('products').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: 'after' }
    );

    return NextResponse.json(
      { message: 'Product updated successfully', product: result.value || updateData },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    );
  }
}
