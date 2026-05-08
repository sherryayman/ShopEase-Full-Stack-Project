'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import OrderStatusTracker from '@/components/OrderStatusTracker';
import toast from 'react-hot-toast';

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    const res = await fetch(`/api/orders/${id}`);
    setOrder(await res.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  const updateStatus = async (status) => {
    setUpdating(true);
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setUpdating(false);
    if (!res.ok) {
      toast.error('Failed');
      return;
    }
    toast.success(`Status: ${status}`);
    load();
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border" /></div>;
  if (!order) return <div>Not found</div>;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Order #{order._id.slice(-8).toUpperCase()}</h3>
        <Link href="/admin/orders" className="btn btn-outline-secondary btn-sm">← Back</Link>
      </div>

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <h5>Tracking</h5>
          <OrderStatusTracker status={order.status} />
          <div className="text-center mt-3">
            <strong className="me-2">Update status:</strong>
            {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => (
              <button
                key={s}
                onClick={() => updateStatus(s)}
                disabled={updating || order.status === s}
                className={`btn btn-sm me-1 ${
                  order.status === s ? 'btn-primary' : 'btn-outline-primary'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-7">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Items</h5>
              {order.items.map((item, i) => (
                <div key={i} className="d-flex justify-content-between py-2 border-bottom">
                  <div className="d-flex align-items-center">
                    <img src={item.image} alt="" style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} />
                    <div className="ms-3">
                      <strong>{item.name}</strong><br />
                      <small className="text-muted">${item.price.toFixed(2)} × {item.quantity}</small>
                    </div>
                  </div>
                  <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                </div>
              ))}
              <div className="mt-3">
                <div className="d-flex justify-content-between"><span>Subtotal</span><span>${order.itemsPrice.toFixed(2)}</span></div>
                <div className="d-flex justify-content-between"><span>Tax</span><span>${order.taxPrice.toFixed(2)}</span></div>
                <div className="d-flex justify-content-between"><span>Shipping</span><span>${order.shippingPrice.toFixed(2)}</span></div>
                <hr />
                <div className="d-flex justify-content-between"><strong>Total</strong><strong>${order.totalPrice.toFixed(2)}</strong></div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-5">
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h6>Customer</h6>
              <p className="mb-0">
                {order.user?.name || order.shippingAddress.fullName}<br />
                <small className="text-muted">{order.user?.email || order.guestEmail}</small>
              </p>
            </div>
          </div>
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h6>Shipping Address</h6>
              <small>
                {order.shippingAddress.street}<br />
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}<br />
                {order.shippingAddress.country}<br />
                📞 {order.shippingAddress.phone}
              </small>
            </div>
          </div>
          <div className="card shadow-sm">
            <div className="card-body">
              <h6>Payment</h6>
              <p className="mb-1"><strong>Method:</strong> <span className="text-capitalize">{order.paymentMethod}</span></p>
              <p className="mb-0">
                <strong>Status:</strong>{' '}
                {order.isPaid ? <span className="badge bg-success">Paid</span> : <span className="badge bg-warning text-dark">Pending</span>}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
