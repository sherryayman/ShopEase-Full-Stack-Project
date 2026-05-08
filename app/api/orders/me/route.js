import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import { requireAuth } from '@/lib/apiAuth';

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    const orders = await Order.find({ user: session.user.id }).sort('-createdAt');
    return NextResponse.json(orders);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
