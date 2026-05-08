'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    const res = await fetch(`/api/orders?${params.toString()}`);
    const data = await res.json();
    setOrders(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const statusBadge = (s) => {
    const map = {
      pending: 'bg-warning text-dark',
      processing: 'bg-info text-dark',
      shipped: 'bg-primary',
      delivered: 'bg-success',
      cancelled: 'bg-danger',
    };
    return <span className={`badge ${map[s] || 'bg-secondary'} text-capitalize`}>{s}</span>;
  };

  return (
    <>
      <h2 className="mb-4">Orders</h2>

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <select
            className="form-select w-auto"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Orders</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Paid</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" className="text-center py-4"><div className="spinner-border spinner-border-sm" /></td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan="8" className="text-center py-4 text-muted">No orders</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o._id}>
                    <td className="font-monospace small">#{o._id.slice(-8).toUpperCase()}</td>
                    <td>{o.user?.name || o.guestEmail || 'Guest'}</td>
                    <td><small>{new Date(o.createdAt).toLocaleDateString()}</small></td>
                    <td>${o.totalPrice.toFixed(2)}</td>
                    <td className="text-capitalize">{o.paymentMethod}</td>
                    <td>{o.isPaid ? <span className="badge bg-success">✓</span> : <span className="badge bg-warning text-dark">No</span>}</td>
                    <td>{statusBadge(o.status)}</td>
                    <td>
                      <Link href={`/admin/orders/${o._id}`} className="btn btn-sm btn-outline-primary">
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
