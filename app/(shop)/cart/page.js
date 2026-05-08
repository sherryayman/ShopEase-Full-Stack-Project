'use client';

import Link from 'next/link';
import { useCart } from '@/hooks/useCart';
import { calculateOrderTotals } from '@/lib/pricing';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, clearCart, hydrated } = useCart();

  if (!hydrated) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h2>Your cart is empty 🛒</h2>
        <p className="text-muted">Looks like you haven&apos;t added anything yet.</p>
        <Link href="/products" className="btn btn-primary mt-3">
          Start Shopping
        </Link>
      </div>
    );
  }

  const { itemsPrice, taxPrice, shippingPrice, totalPrice } = calculateOrderTotals(items);

  return (
    <div className="container py-4">
      <h2 className="mb-4">Shopping Cart</h2>
      <div className="row">
        <div className="col-lg-8">
          {items.map((item) => (
            <div key={item.productId} className="card mb-3 shadow-sm">
              <div className="card-body">
                <div className="row align-items-center">
                  <div className="col-md-2 col-3">
                    <img
                      src={item.image || '/placeholder.png'}
                      alt={item.name}
                      className="img-fluid rounded"
                      style={{ height: '80px', objectFit: 'cover' }}
                    />
                  </div>
                  <div className="col-md-4 col-9">
                    <h6 className="mb-1">
                      <Link
                        href={`/products/${item.productId}`}
                        className="text-dark text-decoration-none"
                      >
                        {item.name}
                      </Link>
                    </h6>
                    <small className="text-muted">${item.price.toFixed(2)} each</small>
                  </div>
                  <div className="col-md-3 col-6 mt-3 mt-md-0">
                    <div className="input-group input-group-sm" style={{ maxWidth: '130px' }}>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        className="form-control text-center"
                        value={item.quantity}
                        min="1"
                        max={item.stock}
                        onChange={(e) =>
                          updateQuantity(item.productId, parseInt(e.target.value) || 1)
                        }
                      />
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="col-md-2 col-4 text-md-end mt-3 mt-md-0">
                    <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                  </div>
                  <div className="col-md-1 col-2 text-end mt-3 mt-md-0">
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => {
                        removeFromCart(item.productId);
                        toast.success('Removed');
                      }}
                      title="Remove"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="d-flex justify-content-between mt-3">
            <Link href="/products" className="btn btn-outline-secondary">
              ← Continue Shopping
            </Link>
            <button
              onClick={() => {
                if (confirm('Clear all items from cart?')) {
                  clearCart();
                  toast.success('Cart cleared');
                }
              }}
              className="btn btn-outline-danger"
            >
              Clear Cart
            </button>
          </div>
        </div>

        <div className="col-lg-4 mt-4 mt-lg-0">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">Order Summary</h5>
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal</span>
                <span>${itemsPrice.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Tax (10%)</span>
                <span>${taxPrice.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Shipping</span>
                <span>
                  {shippingPrice === 0 ? (
                    <span className="text-success">FREE</span>
                  ) : (
                    `$${shippingPrice.toFixed(2)}`
                  )}
                </span>
              </div>
              {shippingPrice > 0 && (
                <small className="text-muted d-block mb-2">
                  Free shipping on orders over $100
                </small>
              )}
              <hr />
              <div className="d-flex justify-content-between mb-3">
                <strong>Total</strong>
                <strong className="fs-5 text-primary">${totalPrice.toFixed(2)}</strong>
              </div>
              <Link href="/checkout" className="btn btn-primary w-100">
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
