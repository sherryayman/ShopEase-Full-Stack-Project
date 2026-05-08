'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function SellerDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/seller/stats')
      .then((r) => r.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5"><div className="spinner-border" /></div>;
  if (!stats) return <div>Failed to load</div>;

  return (
    <>
      <h2 className="mb-4">Seller Dashboard</h2>
      <div className="row">
        <div className="col-md-3 mb-3">
          <div className="card border-success shadow-sm">
            <div className="card-body">
              <small className="text-muted">Revenue</small>
              <h3 className="text-success">${stats.revenue.toFixed(2)}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card border-primary shadow-sm">
            <div className="card-body">
              <small className="text-muted">My Products</small>
              <h3 className="text-primary">{stats.totalProducts}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card border-info shadow-sm">
            <div className="card-body">
              <small className="text-muted">Orders</small>
              <h3 className="text-info">{stats.totalOrders}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card border-warning shadow-sm">
            <div className="card-body">
              <small className="text-muted">Low Stock</small>
              <h3 className="text-warning">{stats.lowStock}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mt-3">
        <div className="card-header bg-white">
          <h5 className="mb-0">Recent Orders Containing Your Products</h5>
        </div>
        <div className="card-body p-0">
          <table className="table mb-0">
            <thead className="table-light">
              <tr><th>Order</th><th>Date</th><th>Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((o) => (
                <tr key={o._id}>
                  <td><small className="font-monospace">#{o._id.slice(-8).toUpperCase()}</small></td>
                  <td><small>{new Date(o.createdAt).toLocaleDateString()}</small></td>
                  <td>${o.totalPrice.toFixed(2)}</td>
                  <td><span className="badge bg-secondary text-capitalize">{o.status}</span></td>
                </tr>
              ))}
              {stats.recentOrders.length === 0 && (
                <tr><td colSpan="4" className="text-center py-3 text-muted">No orders yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-center mt-4">
        <Link href="/seller/products/new" className="btn btn-primary btn-lg">
          + Add New Product
        </Link>
      </div>
    </>
  );
}
