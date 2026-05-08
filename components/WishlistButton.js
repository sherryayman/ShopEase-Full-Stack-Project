'use client';

import { useSession } from 'next-auth/react';
import { useWishlist } from '@/hooks/useWishlist';
import toast from 'react-hot-toast';

export default function WishlistButton({ productId, className = '' }) {
  const { data: session } = useSession();
  const { isWishlisted, toggle } = useWishlist();

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!session) {
      toast.error('Please log in to use wishlist');
      return;
    }
    const wasIn = isWishlisted(productId);
    toggle(productId);
    toast.success(wasIn ? 'Removed from wishlist' : 'Added to wishlist');
  };

  const active = session && isWishlisted(productId);

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`btn btn-sm ${active ? 'btn-danger' : 'btn-outline-danger'} ${className}`}
      title={active ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      {active ? '♥' : '♡'}
    </button>
  );
}
