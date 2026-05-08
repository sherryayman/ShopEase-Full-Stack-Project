'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { fetchProducts, fetchCategories } from '@/services/productService';

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    inStock: searchParams.get('inStock') === 'true',
    sort: searchParams.get('sort') || '-createdAt',
  });

  useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { ...filters, page: searchParams.get('page') || 1 };
    Object.keys(params).forEach((k) => {
      if (params[k] === '' || params[k] === false) delete params[k];
    });

    fetchProducts(params)
      .then((data) => {
        setProducts(data.products);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchParams]);

  const applyFilters = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== '' && v !== false) params.set(k, v);
    });
    router.push(`/products?${params.toString()}`);
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      inStock: false,
      sort: '-createdAt',
    });
    router.push('/products');
  };

  const goToPage = (p) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', p);
    router.push(`/products?${params.toString()}`);
  };

  return (
    <div className="container py-4">
      <div className="row">
        <aside className="col-lg-3 mb-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Filters</h5>

              <div className="mb-3">
                <label className="form-label">Search</label>
                <input
                  type="text"
                  className="form-control"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  placeholder="Product name..."
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <option value="">All</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Price Range</label>
                <div className="d-flex gap-2">
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Min"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  />
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Max"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-check mb-3">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="inStock"
                  checked={filters.inStock}
                  onChange={(e) => setFilters({ ...filters, inStock: e.target.checked })}
                />
                <label className="form-check-label" htmlFor="inStock">
                  In Stock Only
                </label>
              </div>

              <div className="d-grid gap-2">
                <button onClick={applyFilters} className="btn btn-primary">Apply</button>
                <button onClick={resetFilters} className="btn btn-outline-secondary">Reset</button>
              </div>
            </div>
          </div>
        </aside>

        <main className="col-lg-9">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Products ({pagination.total || 0})</h4>
            <select
              className="form-select w-auto"
              value={filters.sort}
              onChange={(e) => {
                setFilters({ ...filters, sort: e.target.value });
                const params = new URLSearchParams(searchParams.toString());
                params.set('sort', e.target.value);
                router.push(`/products?${params.toString()}`);
              }}
            >
              <option value="-createdAt">Newest</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="-rating">Top Rated</option>
            </select>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" />
            </div>
          ) : products.length === 0 ? (
            <div className="alert alert-info">No products found. Try different filters.</div>
          ) : (
            <>
              <div className="row g-3">
                {products.map((p) => (
                  <div key={p._id} className="col-md-6 col-xl-4">
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>

              {pagination.pages > 1 && (
                <nav className="mt-4">
                  <ul className="pagination justify-content-center">
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                      <li key={p} className={`page-item ${p === pagination.page ? 'active' : ''}`}>
                        <button className="page-link" onClick={() => goToPage(p)}>{p}</button>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="container py-5 text-center"><div className="spinner-border text-primary" /></div>}>
      <ProductsContent />
    </Suspense>
  );
}
