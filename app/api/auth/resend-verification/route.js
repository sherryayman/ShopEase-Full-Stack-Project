import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { generateVerificationToken } from '@/lib/auth';
import { sendEmail, verificationEmailTemplate } from '@/services/emailService';

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email: email.toLowerCase() });

    // Important: Don't reveal whether the user exists or not (security)
    // Always return success even if user doesn't exist
    if (!user) {
      return NextResponse.json({
        message: 'If an account exists with this email, a verification link has been sent.',
      });
    }

    if (user.isVerified) {
      return NextResponse.json({
        message: 'This email is already verified. You can sign in now.',
      });
    }

    const token = generateVerificationToken(user.email);
    const link = `${process.env.NEXTAUTH_URL}/api/auth/verify?token=${token}`;

    const result = await sendEmail({
      to: user.email,
      subject: 'Verify your ShopEase account',
      html: verificationEmailTemplate(user.name, link),
    });

    if (!result.success) {
      return NextResponse.json(
        { error: 'Failed to send email. Please try again later.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Verification email sent! Please check your inbox.',
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}