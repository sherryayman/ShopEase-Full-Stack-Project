import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Product from '@/models/Product';
import { requireAuth } from '@/lib/apiAuth';

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    const user = await User.findById(session.user.id).populate({
      path: 'wishlist',
      populate: { path: 'category', select: 'name slug' },
    });
    return NextResponse.json(user.wishlist || []);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    const { productId } = await request.json();
    if (!productId) {
      return NextResponse.json({ error: 'productId required' }, { status: 400 });
    }

    await connectDB();
    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    await User.findByIdAndUpdate(session.user.id, {
      $addToSet: { wishlist: productId },
    });

    return NextResponse.json({ message: 'Added to wishlist' });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    const { productId } = await request.json();
    await connectDB();
    await User.findByIdAndUpdate(session.user.id, {
      $pull: { wishlist: productId },
    });
    return NextResponse.json({ message: 'Removed from wishlist' });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
