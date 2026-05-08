'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchCategories } from '@/services/productService';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error);
  }, []);

  return (
    <div className="container py-4">
      <h2 className="section-title">Browse Categories</h2>
      <div className="row g-3">
        {categories.map((cat) => (
          <div key={cat._id} className="col-md-4 col-lg-3">
            <Link
              href={`/products?category=${cat.slug}`}
              className="text-decoration-none"
            >
              <div className="card border-0 shadow-sm h-100 text-center">
                <div className="card-body">
                  <h5 className="text-dark">{cat.name}</h5>
                  {cat.description && (
                    <p className="text-muted small mb-0">{cat.description}</p>
                  )}
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
