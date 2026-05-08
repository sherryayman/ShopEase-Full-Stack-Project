'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ProductForm({ product = null, isAdmin = false }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);

  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || '',
    discountPrice: product?.discountPrice || '',
    stock: product?.stock || '',
    category: product?.category?._id || product?.category || '',
    isFeatured: product?.isFeatured || false,
  });

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then(setCategories);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        formData.append(k, v);
      });
      imageFiles.forEach((file) => {
        formData.append('images', file);
      });

      const url = product ? `/api/products/${product._id}` : '/api/products';
      const method = product ? 'PUT' : 'POST';

      const res = await fetch(url, { method, body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');

      toast.success(product ? 'Product updated' : 'Product created');
      router.push(isAdmin ? '/admin/products' : '/seller/products');
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label">Product Name *</label>
              <input
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="col-12">
              <label className="form-label">Description *</label>
              <textarea
                className="form-control"
                rows="4"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Price *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="form-control"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Discount Price</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="form-control"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
              />
              <small className="text-muted">Leave 0 for no discount</small>
            </div>

            <div className="col-md-4">
              <label className="form-label">Stock *</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              >
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {isAdmin && (
              <div className="col-md-6 d-flex align-items-end">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="featured"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  <label className="form-check-label" htmlFor="featured">
                    Featured Product
                  </label>
                </div>
              </div>
            )}

            <div className="col-12">
              <label className="form-label">
                Images {!product && '*'}
                {product && <small className="text-muted ms-2">(leave empty to keep existing)</small>}
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                className="form-control"
                onChange={(e) => setImageFiles(Array.from(e.target.files))}
                required={!product}
              />
              {imageFiles.length > 0 && (
                <small className="text-muted">{imageFiles.length} file(s) selected</small>
              )}
              {product?.images?.length > 0 && (
                <div className="mt-2 d-flex gap-2 flex-wrap">
                  {product.images.map((img, i) => (
                    <img
                      key={i}
                      src={img.url}
                      alt=""
                      style={{
                        width: '70px',
                        height: '70px',
                        objectFit: 'cover',
                        borderRadius: '4px',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card-footer bg-white d-flex gap-2 justify-content-end">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn btn-outline-secondary"
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </div>
    </form>
  );
}
