'use client';

import ProductForm from '@/components/ProductForm';

export default function SellerNewProductPage() {
  return (
    <>
      <h2 className="mb-4">New Product</h2>
      <ProductForm isAdmin={false} />
    </>
  );
}
