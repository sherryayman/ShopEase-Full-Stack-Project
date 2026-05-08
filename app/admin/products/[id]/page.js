'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ProductForm from '@/components/ProductForm';

export default function EditProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    fetch(`/api/products/${id}`).then((r) => r.json()).then(setProduct);
  }, [id]);

  if (!product) {
    return <div className="text-center py-5"><div className="spinner-border" /></div>;
  }

  return (
    <>
      <h2 className="mb-4">Edit Product</h2>
      <ProductForm product={product} isAdmin={true} />
    </>
  );
}
