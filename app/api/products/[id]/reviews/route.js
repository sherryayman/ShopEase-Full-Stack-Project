import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import { requireAuth } from '@/lib/apiAuth';

export async function POST(request, { params }) {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    const { rating, comment } = await request.json();

    if (!rating || !comment) {
      return NextResponse.json({ error: 'Rating and comment are required' }, { status: 400 });
    }

    await connectDB();
    const product = await Product.findById(params.id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === session.user.id
    );

    if (alreadyReviewed) {
      return NextResponse.json({ error: 'You already reviewed this product' }, { status: 400 });
    }

    product.reviews.push({
      user: session.user.id,
      name: session.user.name,
      rating: Number(rating),
      comment,
    });

    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;

    await product.save();

    return NextResponse.json({ message: 'Review added' }, { status: 201 });
  } catch (err) {
    console.error('Review error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
