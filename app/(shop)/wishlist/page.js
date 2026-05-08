'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { useWishlist } from '@/hooks/useWishlist';

export default function WishlistPage() {
  const { status } = useSession();
  const router = useRouter();
  const { items, loading } = useWishlist();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  if (loading || status === 'loading') {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h2 className="mb-4">My Wishlist ❤️</h2>

      {items.length === 0 ? (
        <div className="text-center py-5">
          <h5 className="text-muted">Your wishlist is empty</h5>
          <p className="text-muted">Save items you love so you can find them later.</p>
          <Link href="/products" className="btn btn-primary mt-2">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="row g-3">
          {items.map((p) => (
            <div key={p._id} className="col-md-6 col-lg-4 col-xl-3">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
