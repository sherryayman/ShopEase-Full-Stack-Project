import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login?callbackUrl=' + pathname, request.url));
    }
    if (token.role !== 'admin') {
      return NextResponse.redirect(new URL('/?error=forbidden', request.url));
    }
  }

  if (pathname.startsWith('/seller')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login?callbackUrl=' + pathname, request.url));
    }
    if (!['seller', 'admin'].includes(token.role)) {
      return NextResponse.redirect(new URL('/?error=forbidden', request.url));
    }
  }

  const protectedRoutes = ['/profile', '/orders', '/wishlist'];
  if (protectedRoutes.some((route) => pathname.startsWith(route))) {
    if (!token) {
      return NextResponse.redirect(new URL('/login?callbackUrl=' + pathname, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/seller/:path*',
    '/profile/:path*',
    '/orders/:path*',
    '/wishlist/:path*',
  ],
};
