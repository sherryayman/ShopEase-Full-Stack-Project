import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { verifyToken } from '@/lib/auth';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/login?error=invalid-token`);
  }

  const decoded = verifyToken(token);
  if (!decoded?.email) {
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/login?error=expired-token`);
  }

  await connectDB();
  await User.findOneAndUpdate(
    { email: decoded.email },
    { isVerified: true }
  );

  return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/login?verified=true`);
}
