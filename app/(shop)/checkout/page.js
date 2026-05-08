'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useCart } from '@/hooks/useCart';
import { calculateOrderTotals } from '@/lib/pricing';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { items, clearCart, hydrated } = useCart();

  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    paymentMethod: 'cod',
    notes: '',
  });

  useEffect(() => {
    if (session?.user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || session.user.name || '',
        email: prev.email || session.user.email || '',
      }));
    }
  }, [session]);

  if (!hydrated || status === 'loading') {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h3>Your cart is empty</h3>
        <Link href="/products" className="btn btn-primary mt-3">
          Browse Products
        </Link>
      </div>
    );
  }

  const totals = calculateOrderTotals(items);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const orderData = {
        items: items.map((i) => ({
          product: i.productId,
          name: i.name,
          image: i.image,
          price: i.price,
          quantity: i.quantity,
        })),
        shippingAddress: {
          fullName: form.fullName,
          phone: form.phone,
          street: form.street,
          city: form.city,
          state: form.state,
          zipCode: form.zipCode,
          country: form.country,
        },
        paymentMethod: form.paymentMethod,
        guestEmail: !session ? form.email : undefined,
        notes: form.notes,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Order failed');

      if (form.paymentMethod === 'stripe' && data.checkoutUrl) {
        await clearCart();
        window.location.href = data.checkoutUrl;
        return;
      }

      await clearCart();
      toast.success('Order placed!');
      router.push(`/orders/${data.order._id}/confirmation`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4">Checkout</h2>

      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-lg-8">
            {!session && (
              <div className="card shadow-sm mb-3">
                <div className="card-body">
                  <h5 className="card-title">Contact Information</h5>
                  <div className="alert alert-info py-2">
                    <small>
                      Have an account? <Link href="/login">Sign in</Link> for a faster checkout.
                    </small>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="card shadow-sm mb-3">
              <div className="card-body">
                <h5 className="card-title">Shipping Address</h5>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Phone *</label>
                    <input
                      type="tel"
                      className="form-control"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Street Address *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.street}
                      onChange={(e) => setForm({ ...form, street: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-5">
                    <label className="form-label">City *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">State / Region</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">ZIP Code *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.zipCode}
                      onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Country *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="card shadow-sm mb-3">
              <div className="card-body">
                <h5 className="card-title">Payment Method</h5>
                {[
                  { value: 'cod', label: '💵 Cash on Delivery', desc: 'Pay when you receive your order' },
                  { value: 'stripe', label: '💳 Credit / Debit Card (Stripe)', desc: 'Secure payment via Stripe' },
                  { value: 'paypal', label: '🅿️ PayPal', desc: 'Pay with your PayPal account' },
                  { value: 'wallet', label: '👛 Wallet Balance', desc: 'Use your store credit', requiresLogin: true },
                ].map((opt) => (
                  <div key={opt.value} className="form-check mb-2 p-3 border rounded">
                    <input
                      type="radio"
                      className="form-check-input"
                      id={opt.value}
                      name="paymentMethod"
                      value={opt.value}
                      checked={form.paymentMethod === opt.value}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                      disabled={opt.requiresLogin && !session}
                    />
                    <label className="form-check-label ms-2" htmlFor={opt.value}>
                      <strong>{opt.label}</strong>
                      <br />
                      <small className="text-muted">
                        {opt.desc}
                        {opt.requiresLogin && !session && ' (Login required)'}
                      </small>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="card shadow-sm mb-3">
              <div className="card-body">
                <label className="form-label">Order Notes (optional)</label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Special instructions for delivery..."
                />
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card shadow-sm sticky-top" style={{ top: '80px' }}>
              <div className="card-body">
                <h5 className="card-title mb-3">Order Summary</h5>
                <div className="mb-3" style={{ maxHeight: '250px', overflowY: 'auto' }}>
                  {items.map((item) => (
                    <div
                      key={item.productId}
                      className="d-flex justify-content-between align-items-center mb-2"
                    >
                      <div className="d-flex align-items-center">
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{
                            width: '40px',
                            height: '40px',
                            objectFit: 'cover',
                            borderRadius: '4px',
                          }}
                        />
                        <small className="ms-2">
                          {item.name} × {item.quantity}
                        </small>
                      </div>
                      <small>${(item.price * item.quantity).toFixed(2)}</small>
                    </div>
                  ))}
                </div>
                <hr />
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal</span>
                  <span>${totals.itemsPrice.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Tax</span>
                  <span>${totals.taxPrice.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Shipping</span>
                  <span>
                    {totals.shippingPrice === 0 ? 'FREE' : `$${totals.shippingPrice.toFixed(2)}`}
                  </span>
                </div>
                <hr />
                <div className="d-flex justify-content-between mb-3">
                  <strong>Total</strong>
                  <strong className="text-primary fs-5">
                    ${totals.totalPrice.toFixed(2)}
                  </strong>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={submitting}
                >
                  {submitting ? 'Processing...' : 'Place Order'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
