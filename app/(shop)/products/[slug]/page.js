'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { fetchProduct } from '@/services/productService';
import { useCart } from '@/hooks/useCart';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { data: session } = useSession();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadProduct = async () => {
    try {
      const data = await fetchProduct(slug);
      setProduct(data);
    } catch {
      toast.error('Product not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [slug]);

  const finalPrice = product?.discountPrice > 0 ? product.discountPrice : product?.price;

  const handleAddToCart = () => {
    addToCart({
      productId: product._id,
      name: product.name,
      price: finalPrice,
      image: product.images[0]?.url,
      stock: product.stock,
      quantity,
    });
    toast.success('Added to cart');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!session) {
      toast.error('Please log in to review');
      return;
    }
    setSubmitting(true);
    const res = await fetch(`/api/products/${product._id}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewForm),
    });
    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      toast.error(data.error);
    } else {
      toast.success('Review added!');
      setReviewForm({ rating: 5, comment: '' });
      loadProduct();
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (!product) {
    return <div className="container py-5"><h3>Product not found</h3></div>;
  }

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-md-6 mb-4">
          <img
            src={product.images[activeImage]?.url}
            alt={product.name}
            className="img-fluid rounded shadow-sm mb-3"
            style={{ width: '100%', maxHeight: '450px', objectFit: 'cover' }}
          />
          <div className="d-flex gap-2 flex-wrap">
            {product.images.map((img, i) => (
              <img
                key={i}
                src={img.url}
                onClick={() => setActiveImage(i)}
                className={`rounded ${i === activeImage ? 'border border-primary border-2' : ''}`}
                style={{ width: '70px', height: '70px', objectFit: 'cover', cursor: 'pointer' }}
                alt=""
              />
            ))}
          </div>
        </div>

        <div className="col-md-6">
          <h2>{product.name}</h2>
          <p className="text-muted">Category: {product.category?.name}</p>

          {product.rating > 0 && (
            <p>
              <span className="text-warning">{'★'.repeat(Math.round(product.rating))}</span>
              <span className="text-muted ms-2">({product.numReviews} reviews)</span>
            </p>
          )}

          <h3 className="text-primary mb-3">
            ${finalPrice?.toFixed(2)}
            {product.discountPrice > 0 && (
              <small className="text-muted text-decoration-line-through ms-2 fs-5">
                ${product.price.toFixed(2)}
              </small>
            )}
          </h3>

          <p>{product.description}</p>

          <p className={product.stock > 0 ? 'text-success' : 'text-danger'}>
            {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
          </p>

          {product.stock > 0 && (
            <div className="d-flex align-items-center gap-3 mb-3">
              <label>Quantity:</label>
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className="form-control"
                style={{ width: '90px' }}
              />
            </div>
          )}

          <button
            onClick={handleAddToCart}
            className="btn btn-primary btn-lg"
            disabled={product.stock <= 0}
          >
            🛒 Add to Cart
          </button>
        </div>
      </div>

      <hr className="my-5" />
      <div className="row">
        <div className="col-md-7">
          <h4 className="mb-3">Reviews ({product.numReviews})</h4>
          {product.reviews.length === 0 && <p className="text-muted">No reviews yet.</p>}
          {product.reviews.map((r) => (
            <div key={r._id} className="card mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <strong>{r.name}</strong>
                  <small className="text-muted">{new Date(r.createdAt).toLocaleDateString()}</small>
                </div>
                <div className="text-warning">{'★'.repeat(r.rating)}</div>
                <p className="mb-0 mt-2">{r.comment}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="col-md-5">
          <div className="card">
            <div className="card-body">
              <h5>Write a Review</h5>
              {!session ? (
                <p className="text-muted">Log in to leave a review.</p>
              ) : (
                <form onSubmit={handleReviewSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Rating</label>
                    <select
                      className="form-select"
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{'★'.repeat(n)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Comment</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
