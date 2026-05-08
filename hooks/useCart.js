'use client';

import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useSession } from 'next-auth/react';

const CartContext = createContext();
const STORAGE_KEY = 'cart';

export function CartProvider({ children }) {
  const { data: session, status } = useSession();
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const skipPersistRef = useRef(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setItems(JSON.parse(stored));
      } catch {}
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (status !== 'authenticated' || !hydrated) return;

    const syncWithDB = async () => {
      try {
        const res = await fetch('/api/cart');
        const dbCart = await res.json();

        const localItems = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        const dbItems = (dbCart.items || []).map((i) => ({
          productId: i.product.toString(),
          name: i.name,
          image: i.image,
          price: i.price,
          quantity: i.quantity,
          stock: i.stock,
        }));

        const merged = [...dbItems];
        localItems.forEach((local) => {
          const idx = merged.findIndex((m) => m.productId === local.productId);
          if (idx >= 0) {
            merged[idx].quantity = Math.max(merged[idx].quantity, local.quantity);
          } else {
            merged.push(local);
          }
        });

        skipPersistRef.current = true;
        setItems(merged);

        await fetch('/api/cart', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: merged }),
        });
      } catch (err) {
        console.error('Cart sync error:', err);
      }
    };

    syncWithDB();
  }, [status, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (skipPersistRef.current) {
      skipPersistRef.current = false;
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

    if (status === 'authenticated') {
      const timer = setTimeout(() => {
        fetch('/api/cart', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items }),
        }).catch(console.error);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [items, hydrated, status]);

  const addToCart = (item) => {
    setItems((prev) => {
      const existing = prev.find((p) => p.productId === item.productId);
      if (existing) {
        const newQty = Math.min(existing.quantity + item.quantity, item.stock);
        return prev.map((p) =>
          p.productId === item.productId ? { ...p, quantity: newQty } : p
        );
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((p) => p.productId !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;
    setItems((prev) =>
      prev.map((p) =>
        p.productId === productId
          ? { ...p, quantity: Math.min(quantity, p.stock) }
          : p
      )
    );
  };

  const clearCart = async () => {
    setItems([]);
    if (status === 'authenticated') {
      await fetch('/api/cart', { method: 'DELETE' }).catch(console.error);
    }
  };

  const totalItems = items.reduce((sum, p) => sum + p.quantity, 0);
  const subtotal = items.reduce((sum, p) => sum + p.price * p.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        hydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
