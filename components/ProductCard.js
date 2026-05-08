'use client';

import Link from 'next/link';
import { useCart } from '@/hooks/useCart';
import WishlistButton from './WishlistButton';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const finalPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;

  const handleAdd = () => {
    if (product.stock <= 0) {
      toast.error('Out of stock');
      return;
    }
    addToCart({
      productId: product._id,
      name: product.name,
      price: finalPrice,
      image: product.images[0]?.url,
      stock: product.stock,
      quantity: 1,
    });
    toast.success('Added to cart');
  };

  return (
    <div className="card product-card border-0 shadow-sm position-relative">
      <div className="position-absolute top-0 end-0 m-2" style={{ zIndex: 1 }}>
        <WishlistButton productId={product._id} />
      </div>
      <Link href={`/products/${product.slug}`}>
        <img
          src={product.images[0]?.url || '/placeholder.png'}
          className="card-img-top"
          alt={product.name}
        />
      </Link>
      <div className="card-body d-flex flex-column">
        <h6 className="card-title">
          <Link href={`/products/${product.slug}`} className="text-dark text-decoration-none">
            {product.name}
          </Link>
        </h6>
        <div className="mb-2">
          {hasDiscount ? (
            <>
              <span className="text-danger fw-bold">${finalPrice.toFixed(2)}</span>
              <small className="text-muted text-decoration-line-through ms-2">
                ${product.price.toFixed(2)}
              </small>
            </>
          ) : (
            <span className="fw-bold">${product.price.toFixed(2)}</span>
          )}
        </div>
        {product.rating > 0 && (
          <small className="text-warning mb-2">
            {'★'.repeat(Math.round(product.rating))}
            <span className="text-muted ms-1">({product.numReviews})</span>
          </small>
        )}
        <button
          onClick={handleAdd}
          disabled={product.stock <= 0}
          className="btn btn-primary btn-sm mt-auto"
        >
          {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
