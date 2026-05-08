'use client';

import { SessionProvider } from 'next-auth/react';
import { CartProvider } from '@/hooks/useCart';

export default function Providers({ children }) {
  return (
    <SessionProvider>
      <CartProvider>{children}</CartProvider>
    </SessionProvider>
  );
}
