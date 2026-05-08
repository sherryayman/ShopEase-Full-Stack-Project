import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Cart from '@/models/Cart';
import { requireAuth } from '@/lib/apiAuth';

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    let cart = await Cart.findOne({ user: session.user.id });
    if (!cart) {
      cart = await Cart.create({ user: session.user.id, items: [] });
    }
    return NextResponse.json(cart);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    const { items } = await request.json();
    await connectDB();

    const dbItems = (items || []).map((item) => ({
      product: item.productId,
      name: item.name,
      image: item.image,
      price: item.price,
      quantity: item.quantity,
      stock: item.stock,
    }));

    const cart = await Cart.findOneAndUpdate(
      { user: session.user.id },
      { items: dbItems },
      { new: true, upsert: true }
    );

    return NextResponse.json(cart);
  } catch (err) {
    console.error('Cart PUT error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE() {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    await Cart.findOneAndUpdate(
      { user: session.user.id },
      { items: [] },
      { upsert: true }
    );
    return NextResponse.json({ message: 'Cart cleared' });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
