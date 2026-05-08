'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (roleFilter) params.set('role', roleFilter);
    const res = await fetch(`/api/admin/users?${params.toString()}`);
    const data = await res.json();
    setUsers(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateUser = async (id, updates) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || 'Failed');
      return;
    }
    toast.success('Updated');
    load();
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user? (soft delete)')) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      toast.error('Failed');
      return;
    }
    toast.success('Deleted');
    load();
  };

  return (
    <>
      <h2 className="mb-4">User Management</h2>

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="row g-2">
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load()}
              />
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="">All Roles</option>
                <option value="customer">Customer</option>
                <option value="seller">Seller</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="col-md-3">
              <button onClick={load} className="btn btn-primary w-100">
                Search
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Verified</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    <div className="spinner-border text-primary spinner-border-sm" />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className={u.isDeleted ? 'text-muted' : ''}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        value={u.role}
                        onChange={(e) => updateUser(u._id, { role: e.target.value })}
                        disabled={u.isDeleted}
                      >
                        <option value="customer">customer</option>
                        <option value="seller">seller</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td>
                      <button
                        onClick={() => updateUser(u._id, { isActive: !u.isActive })}
                        className={`btn btn-sm ${
                          u.isActive ? 'btn-success' : 'btn-outline-secondary'
                        }`}
                        disabled={u.isDeleted}
                      >
                        {u.isActive ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                    <td>
                      {u.isVerified ? (
                        <span className="badge bg-success">✓</span>
                      ) : (
                        <button
                          onClick={() => updateUser(u._id, { isVerified: true })}
                          className="btn btn-sm btn-outline-warning"
                        >
                          Verify
                        </button>
                      )}
                    </td>
                    <td>
                      <small>{new Date(u.createdAt).toLocaleDateString()}</small>
                    </td>
                    <td>
                      {u.isDeleted ? (
                        <span className="badge bg-danger">Deleted</span>
                      ) : (
                        <button
                          onClick={() => deleteUser(u._id)}
                          className="btn btn-sm btn-outline-danger"
                        >
                          Delete
                        </button>
                      )}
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
