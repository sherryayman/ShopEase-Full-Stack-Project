import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { requireAuth } from '@/lib/apiAuth';
import { hashPassword, comparePassword } from '@/lib/auth';

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  await connectDB();
  const user = await User.findById(session.user.id);
  return NextResponse.json(user);
}

export async function PUT(request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();

    const user = await User.findById(session.user.id).select('+password');
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (body.name) user.name = body.name;
    if (body.phone !== undefined) user.phone = body.phone;
    if (body.address) user.address = body.address;

    if (body.newPassword) {
      if (!body.currentPassword) {
        return NextResponse.json(
          { error: 'Current password required' },
          { status: 400 }
        );
      }
      const valid = await comparePassword(body.currentPassword, user.password || '');
      if (!valid) {
        return NextResponse.json({ error: 'Wrong current password' }, { status: 400 });
      }
      if (body.newPassword.length < 6) {
        return NextResponse.json(
          { error: 'Password must be at least 6 characters' },
          { status: 400 }
        );
      }
      user.password = await hashPassword(body.newPassword);
    }

    await user.save();
    const { password, ...safeUser } = user.toObject();
    return NextResponse.json(safeUser);
  } catch (err) {
    console.error('Profile update error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
