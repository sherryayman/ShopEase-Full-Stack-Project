'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function SellerProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/seller/products');
    setProducts(await res.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (!res.ok) { toast.error('Failed'); return; }
    toast.success('Deleted');
    load();
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Products</h2>
        <Link href="/seller/products/new" className="btn btn-primary">+ New Product</Link>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center py-4"><div className="spinner-border spinner-border-sm" /></td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-4 text-muted">No products yet. <Link href="/seller/products/new">Add your first one</Link></td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id}>
                    <td><img src={p.images[0]?.url} alt="" style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} /></td>
                    <td>{p.name}</td>
                    <td>{p.category?.name}</td>
                    <td>${p.price.toFixed(2)}</td>
                    <td>
                      <span className={`badge ${p.stock === 0 ? 'bg-danger' : p.stock < 5 ? 'bg-warning text-dark' : 'bg-success'}`}>{p.stock}</span>
                    </td>
                    <td>
                      <Link href={`/seller/products/${p._id}`} className="btn btn-sm btn-outline-primary me-1">Edit</Link>
                      <button onClick={() => handleDelete(p._id)} className="btn btn-sm btn-outline-danger">Delete</button>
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
