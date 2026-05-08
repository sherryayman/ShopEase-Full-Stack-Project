'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { fetchOrder } from '@/services/orderService';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder(id)
      .then(setOrder)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container py-5 text-center">
        <h3>Order not found</h3>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card shadow-sm border-success">
            <div className="card-body text-center p-5">
              <div style={{ fontSize: '3rem' }}>✅</div>
              <h2 className="mt-3 text-success">Thank you for your order!</h2>
              <p className="text-muted">
                Your order has been confirmed. We&apos;ll send you a shipping update soon.
              </p>
              <p>
                <strong>Order ID:</strong> #{order._id}
              </p>
            </div>
          </div>

          <div className="card shadow-sm mt-4">
            <div className="card-body">
              <h5>Order Details</h5>
              {order.items.map((item, i) => (
                <div
                  key={i}
                  className="d-flex justify-content-between border-bottom py-2"
                >
                  <div className="d-flex align-items-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{
                        width: '50px',
                        height: '50px',
                        objectFit: 'cover',
                        borderRadius: '4px',
                      }}
                    />
                    <div className="ms-3">
                      <div>{item.name}</div>
                      <small className="text-muted">Qty: {item.quantity}</small>
                    </div>
                  </div>
                  <div>${(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}

              <div className="mt-3">
                <div className="d-flex justify-content-between">
                  <span>Subtotal</span>
                  <span>${order.itemsPrice.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Tax</span>
                  <span>${order.taxPrice.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Shipping</span>
                  <span>${order.shippingPrice.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mt-2 pt-2 border-top">
                  <strong>Total</strong>
                  <strong>${order.totalPrice.toFixed(2)}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="card shadow-sm mt-3">
            <div className="card-body">
              <h6>Shipping to</h6>
              <p className="mb-0">
                {order.shippingAddress.fullName}
                <br />
                {order.shippingAddress.street}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.zipCode}
                <br />
                {order.shippingAddress.country}
                <br />
                <small className="text-muted">📞 {order.shippingAddress.phone}</small>
              </p>
            </div>
          </div>

          <div className="text-center mt-4">
            <Link href={`/orders/${order._id}`} className="btn btn-primary me-2">
              Track Order
            </Link>
            <Link href="/products" className="btn btn-outline-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
