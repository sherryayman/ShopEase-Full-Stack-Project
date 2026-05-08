'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export function useWishlist() {
  const { status } = useSession();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ids, setIds] = useState(new Set());

  const refresh = useCallback(async () => {
    if (status !== 'authenticated') {
      setItems([]);
      setIds(new Set());
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/wishlist');
      const data = await res.json();
      setItems(data);
      setIds(new Set(data.map((p) => p._id)));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = async (productId) => {
    setIds((prev) => new Set([...prev, productId]));
    try {
      await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
    } catch {
      setIds((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }
  };

  const remove = async (productId) => {
    setIds((prev) => {
      const next = new Set(prev);
      next.delete(productId);
      return next;
    });
    setItems((prev) => prev.filter((p) => p._id !== productId));
    try {
      await fetch('/api/wishlist', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
    } catch {
      refresh();
    }
  };

  const toggle = (productId) => {
    if (ids.has(productId)) return remove(productId);
    return add(productId);
  };

  const isWishlisted = (productId) => ids.has(productId);

  return { items, loading, isWishlisted, toggle, add, remove, refresh };
}
