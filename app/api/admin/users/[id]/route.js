import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { requireAuth } from '@/lib/apiAuth';

export async function PUT(request, { params }) {
  const { session, error } = await requireAuth(['admin']);
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();

    if (params.id === session.user.id && body.role && body.role !== 'admin') {
      return NextResponse.json(
        { error: 'You cannot change your own role' },
        { status: 400 }
      );
    }

    const allowed = {};
    if (body.role && ['customer', 'seller', 'admin'].includes(body.role)) {
      allowed.role = body.role;
    }
    if (typeof body.isActive === 'boolean') allowed.isActive = body.isActive;
    if (typeof body.isVerified === 'boolean') allowed.isVerified = body.isVerified;

    const user = await User.findByIdAndUpdate(params.id, allowed, { new: true });
    return NextResponse.json(user);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { session, error } = await requireAuth(['admin']);
  if (error) return error;

  try {
    if (params.id === session.user.id) {
      return NextResponse.json(
        { error: 'You cannot delete your own account' },
        { status: 400 }
      );
    }

    await connectDB();
    await User.findByIdAndUpdate(params.id, {
      isDeleted: true,
      isActive: false,
    });
    return NextResponse.json({ message: 'User deleted (soft)' });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
