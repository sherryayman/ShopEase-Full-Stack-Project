'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    link: '/products',
    position: 'hero',
    image: null,
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/banners');
    setBanners(await res.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));

    const res = await fetch('/api/banners', { method: 'POST', body: fd });
    if (!res.ok) {
      toast.error('Failed');
      return;
    }
    toast.success('Banner created');
    setForm({ title: '', subtitle: '', link: '/products', position: 'hero', image: null });
    e.target.reset();
    load();
  };

  const toggleActive = async (banner) => {
    await fetch(`/api/banners/${banner._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !banner.isActive }),
    });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this banner?')) return;
    await fetch(`/api/banners/${id}`, { method: 'DELETE' });
    toast.success('Deleted');
    load();
  };

  return (
    <>
      <h2 className="mb-4">Banner Management</h2>

      <div className="row">
        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>New Banner</h5>
              <form onSubmit={handleSubmit}>
                <div className="mb-2">
                  <label className="form-label">Title</label>
                  <input className="form-control" required value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </div>
                <div className="mb-2">
                  <label className="form-label">Subtitle</label>
                  <input className="form-control" value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
                </div>
                <div className="mb-2">
                  <label className="form-label">Link</label>
                  <input className="form-control" value={form.link}
                    onChange={(e) => setForm({ ...form, link: e.target.value })} />
                </div>
                <div className="mb-2">
                  <label className="form-label">Position</label>
                  <select className="form-select" value={form.position}
                    onChange={(e) => setForm({ ...form, position: e.target.value })}>
                    <option value="hero">Hero</option>
                    <option value="middle">Middle</option>
                    <option value="sidebar">Sidebar</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Image</label>
                  <input type="file" accept="image/*" className="form-control" required
                    onChange={(e) => setForm({ ...form, image: e.target.files[0] })} />
                </div>
                <button type="submit" className="btn btn-primary w-100">Create</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-8">
          {loading ? (
            <div className="text-center"><div className="spinner-border" /></div>
          ) : (
            <div className="row g-3">
              {banners.map((b) => (
                <div key={b._id} className="col-md-6">
                  <div className="card shadow-sm">
                    <img src={b.image?.url} alt={b.title} className="card-img-top" style={{ height: '150px', objectFit: 'cover' }} />
                    <div className="card-body">
                      <h6 className="mb-1">{b.title}</h6>
                      <small className="text-muted">{b.subtitle}</small>
                      <div className="mt-2">
                        <span className="badge bg-secondary me-1">{b.position}</span>
                        {b.isActive ? <span className="badge bg-success">Active</span> : <span className="badge bg-warning text-dark">Inactive</span>}
                      </div>
                      <div className="d-flex gap-2 mt-2">
                        <button onClick={() => toggleActive(b)} className="btn btn-sm btn-outline-primary flex-grow-1">
                          {b.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button onClick={() => handleDelete(b._id)} className="btn btn-sm btn-outline-danger">Delete</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {banners.length === 0 && <p className="text-center text-muted">No banners yet</p>}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
