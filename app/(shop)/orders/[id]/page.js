'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import OrderStatusTracker from '@/components/OrderStatusTracker';
import { fetchOrder, cancelOrder } from '@/services/orderService';
import toast from 'react-hot-toast';

export default function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await fetchOrder(id);
      setOrder(data);
    } catch (err) {
      toast.error('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    try {
      await cancelOrder(id);
      toast.success('Order cancelled');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (!order) return <div className="container py-5">Order not found</div>;

  const canCancel = ['pending', 'processing'].includes(order.status);

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Order #{order._id.slice(-8).toUpperCase()}</h3>
        <Link href="/orders" className="btn btn-outline-secondary btn-sm">
          ← All Orders
        </Link>
      </div>

      <small className="text-muted">
        Placed on {new Date(order.createdAt).toLocaleString()}
      </small>

      <div className="card shadow-sm mt-3">
        <div className="card-body">
          <h5>Status</h5>
          <OrderStatusTracker status={order.status} />
          {canCancel && (
            <div className="text-center mt-3">
              <button onClick={handleCancel} className="btn btn-outline-danger btn-sm">
                Cancel Order
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="row mt-3">
        <div className="col-md-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Items</h5>
              {order.items.map((item, i) => (
                <div
                  key={i}
                  className="d-flex justify-content-between align-items-center border-bottom py-2"
                >
                  <div className="d-flex align-items-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{
                        width: '60px',
                        height: '60px',
                        objectFit: 'cover',
                        borderRadius: '4px',
                      }}
                    />
                    <div className="ms-3">
                      <strong>{item.name}</strong>
                      <br />
                      <small className="text-muted">
                        ${item.price.toFixed(2)} × {item.quantity}
                      </small>
                    </div>
                  </div>
                  <div>
                    <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h6>Summary</h6>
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
              <hr />
              <div className="d-flex justify-content-between">
                <strong>Total</strong>
                <strong>${order.totalPrice.toFixed(2)}</strong>
              </div>
            </div>
          </div>

          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h6>Payment</h6>
              <p className="mb-1">
                <strong>Method:</strong>{' '}
                {{
                  cod: 'Cash on Delivery',
                  stripe: 'Credit Card',
                  paypal: 'PayPal',
                  wallet: 'Wallet',
                }[order.paymentMethod]}
              </p>
              <p className="mb-0">
                <strong>Status:</strong>{' '}
                {order.isPaid ? (
                  <span className="badge bg-success">Paid</span>
                ) : (
                  <span className="badge bg-warning text-dark">Pending</span>
                )}
              </p>
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-body">
              <h6>Shipping Address</h6>
              <small>
                {order.shippingAddress.fullName}
                <br />
                {order.shippingAddress.street}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.zipCode}
                <br />
                {order.shippingAddress.country}
                <br />
                📞 {order.shippingAddress.phone}
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
