'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((r) => r.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (!stats) return <div>Failed to load</div>;

  const StatCard = ({ title, value, icon, color }) => (
    <div className="col-md-6 col-xl-3 mb-3">
      <div className={`card shadow-sm border-${color}`}>
        <div className="card-body">
          <div className="d-flex justify-content-between">
            <div>
              <h6 className="text-muted mb-1">{title}</h6>
              <h3 className={`text-${color} mb-0`}>{value}</h3>
            </div>
            <div style={{ fontSize: '2.5rem' }}>{icon}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <h2 className="mb-4">Dashboard</h2>

      <div className="row">
        <StatCard
          title="Total Revenue"
          value={`$${stats.totalRevenue.toFixed(2)}`}
          icon="💰"
          color="success"
        />
        <StatCard title="Orders" value={stats.totalOrders} icon="📋" color="primary" />
        <StatCard
          title="Pending Orders"
          value={stats.pendingOrders}
          icon="⏳"
          color="warning"
        />
        <StatCard title="Users" value={stats.totalUsers} icon="👥" color="info" />
      </div>

      <div className="row mt-4">
        <div className="col-lg-7">
          <div className="card shadow-sm">
            <div className="card-header bg-white">
              <h5 className="mb-0">Recent Orders</h5>
            </div>
            <div className="card-body p-0">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((o) => (
                    <tr key={o._id}>
                      <td>
                        <Link href={`/admin/orders/${o._id}`} className="text-decoration-none">
                          #{o._id.slice(-6).toUpperCase()}
                        </Link>
                      </td>
                      <td>{o.user?.name || o.guestEmail || 'Guest'}</td>
                      <td>${o.totalPrice.toFixed(2)}</td>
                      <td>
                        <span className="badge bg-secondary text-capitalize">{o.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {stats.recentOrders.length === 0 && (
                <p className="text-center text-muted my-3">No orders yet</p>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card shadow-sm">
            <div className="card-header bg-white">
              <h5 className="mb-0">⚠️ Low Stock Alert</h5>
            </div>
            <div className="card-body p-0">
              {stats.lowStockProducts.length === 0 ? (
                <p className="text-center text-muted my-3">All products in good stock 👍</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {stats.lowStockProducts.map((p) => (
                    <li
                      key={p._id}
                      className="list-group-item d-flex justify-content-between align-items-center"
                    >
                      <Link href={`/admin/products/${p._id}`} className="text-decoration-none">
                        {p.name}
                      </Link>
                      <span className="badge bg-danger">{p.stock} left</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {stats.monthlySales.length > 0 && (
        <div className="card shadow-sm mt-4">
          <div className="card-header bg-white">
            <h5 className="mb-0">Sales Last 6 Months</h5>
          </div>
          <div className="card-body">
            <table className="table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Orders</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {stats.monthlySales.map((m) => (
                  <tr key={m._id}>
                    <td>{m._id}</td>
                    <td>{m.count}</td>
                    <td>${m.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
