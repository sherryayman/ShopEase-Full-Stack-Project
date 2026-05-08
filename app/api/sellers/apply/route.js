import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { requireAuth } from '@/lib/apiAuth';

export async function POST() {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    const user = await User.findById(session.user.id);
    if (user.role === 'seller') {
      return NextResponse.json({ error: 'You are already a seller' }, { status: 400 });
    }
    if (user.role === 'admin') {
      return NextResponse.json({ error: 'Admins cannot become sellers' }, { status: 400 });
    }

    user.role = 'seller';
    await user.save();
    return NextResponse.json({ message: 'You are now a seller! Please log in again to refresh your session.' });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
