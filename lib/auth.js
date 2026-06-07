import bcrypt from 'bcrypt';
import { connectToDatabase } from './db';
import { ObjectId } from 'mongodb';

export async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

export async function verifyPassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}

export async function createUser({ name, email, password, phone, location, role = 'BUYER' }) {
  const hashedPassword = await hashPassword(password);
  const db = await connectToDatabase();

  const user = {
    name,
    email,
    password: hashedPassword,
    phone,
    address: location,
    role,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const result = await db.collection('users').insertOne(user);
  user._id = result.insertedId;

  // Return user without password
  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function validateUser(email, password) {
  const db = await connectToDatabase();
  const user = await db.collection('users').findOne({ email });

  if (!user) {
    return null;
  }

  const isValid = await verifyPassword(password, user.password);
  if (!isValid) {
    return null;
  }

  // Return user without password
  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function getUserById(id) {
  const db = await connectToDatabase();
  const user = await db.collection('users').findOne({ _id: new ObjectId(id) });
  if (user) {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  return null;
}

export async function getUserByEmail(email) {
  const db = await connectToDatabase();
  const user = await db.collection('users').findOne({ email });
  if (user) {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  return null;
}