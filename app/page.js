import Link from 'next/link';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import ProductCardWrapper from '@/components/ProductCardWrapper';

async function getHomepageData() {
  try {
    await connectDB();
    const [featured, latest, categories] = await Promise.all([
      Product.find({ isActive: true, isFeatured: true })
        .populate('category', 'name slug')
        .limit(8)
        .lean(),
      Product.find({ isActive: true })
        .populate('category', 'name slug')
        .sort('-createdAt')
        .limit(4)
        .lean(),
      Category.find({ isActive: true }).limit(6).lean(),
    ]);

    return {
      featured: JSON.parse(JSON.stringify(featured)),
      latest: JSON.parse(JSON.stringify(latest)),
      categories: JSON.parse(JSON.stringify(categories)),
    };
  } catch (err) {
    console.error('Homepage data error:', err);
    return { featured: [], latest: [], categories: [] };
  }
}

export default async function HomePage() {
  const { featured, latest, categories } = await getHomepageData();

  return (
    <>
      <section
        className="text-white py-5"
        style={{ background: 'linear-gradient(135deg, #0d6efd, #6610f2)' }}
      >
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-7">
              <h1 className="display-4 fw-bold">Welcome to ShopEase</h1>
              <p className="lead">Discover amazing products at unbeatable prices.</p>
              <Link href="/products" className="btn btn-light btn-lg mt-2">
                Shop Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-4">
        {categories.length > 0 && (
          <section className="mb-5">
            <h3 className="section-title">Shop by Category</h3>
            <div className="row g-3">
              {categories.map((cat) => (
                <div key={cat._id} className="col-6 col-md-4 col-lg-2">
                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="text-decoration-none"
                  >
                    <div className="card border-0 shadow-sm text-center h-100">
                      <div className="card-body">
                        <strong className="text-dark">{cat.name}</strong>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {featured.length > 0 && (
          <section className="mb-5">
            <h3 className="section-title">Featured Products</h3>
            <div className="row g-3">
              {featured.map((p) => (
                <div key={p._id} className="col-6 col-md-4 col-lg-3">
                  <ProductCardWrapper product={p} />
                </div>
              ))}
            </div>
          </section>
        )}

        {latest.length > 0 && (
          <section className="mb-5">
            <h3 className="section-title">New Arrivals</h3>
            <div className="row g-3">
              {latest.map((p) => (
                <div key={p._id} className="col-6 col-md-4 col-lg-3">
                  <ProductCardWrapper product={p} />
                </div>
              ))}
            </div>
          </section>
        )}

        {featured.length === 0 && latest.length === 0 && (
          <section className="text-center py-5">
            <h4>Welcome to ShopEase!</h4>
            <p className="text-muted">No products yet. Run the seed script to add sample data.</p>
            <Link href="/products" className="btn btn-primary">Browse All Products</Link>
          </section>
        )}
      </div>
    </>
  );
}
