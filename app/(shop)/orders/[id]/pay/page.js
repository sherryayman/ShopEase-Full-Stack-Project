'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { fetchOrder } from '@/services/orderService';
import toast from 'react-hot-toast';

function PayContent() {
  const { id } = useParams();
  const params = useSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    fetchOrder(id)
      .then(setOrder)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handlePay = async () => {
    setPaying(true);
    try {
      const res = await fetch('/api/payments/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: id }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      toast.error(err.message);
      setPaying(false);
    }
  };

  if (loading) return <div className="container py-5 text-center"><div className="spinner-border" /></div>;
  if (!order) return <div className="container py-5">Order not found</div>;

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              {params.get('cancelled') === 'true' && (
                <div className="alert alert-warning">
                  Payment was cancelled. You can try again below.
                </div>
              )}
              <h4>Complete Your Payment</h4>
              <p className="text-muted">
                Order <strong>#{order._id.slice(-8).toUpperCase()}</strong>
              </p>
              <hr />
              <div className="d-flex justify-content-between">
                <span>Total</span>
                <strong className="fs-5 text-primary">${order.totalPrice.toFixed(2)}</strong>
              </div>
              <button
                onClick={handlePay}
                disabled={paying || order.isPaid}
                className="btn btn-primary w-100 mt-3"
              >
                {order.isPaid ? '✅ Already Paid' : paying ? 'Redirecting...' : '💳 Pay Now'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PayPage() {
  return (
    <Suspense fallback={<div className="container py-5 text-center"><div className="spinner-border" /></div>}>
      <PayContent />
    </Suspense>
  );
}
