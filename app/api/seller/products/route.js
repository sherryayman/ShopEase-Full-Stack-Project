import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import { requireAuth } from '@/lib/apiAuth';

export async function GET() {
  const { session, error } = await requireAuth(['seller', 'admin']);
  if (error) return error;

  try {
    await connectDB();
    const products = await Product.find({ seller: session.user.id })
      .populate('category', 'name')
      .sort('-createdAt');
    return NextResponse.json(products);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
