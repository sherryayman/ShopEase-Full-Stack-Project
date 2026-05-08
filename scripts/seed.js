// Run with: node scripts/seed.js
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const categorySchema = new mongoose.Schema({
  name: String,
  slug: String,
  description: String,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name: String,
  slug: String,
  description: String,
  price: Number,
  discountPrice: { type: Number, default: 0 },
  images: [{ url: String, publicId: String }],
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  stock: Number,
  isFeatured: Boolean,
  isActive: { type: Boolean, default: true },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  reviews: [],
}, { timestamps: true });

const Category = mongoose.model('Category', categorySchema);
const Product = mongoose.model('Product', productSchema);

// Helper: builds an image object from a Unsplash URL
const img = (url) => ({ url, publicId: '' });

async function seed() {
  if (!process.env.MONGODB_URI) {
    console.error(' MONGODB_URI not set in .env.local');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log(' Connected to MongoDB');

  await Category.deleteMany({});
  await Product.deleteMany({});
  console.log(' Cleared existing categories & products');

  // ====== CATEGORIES ======
  const categories = await Category.insertMany([
    { name: 'Electronics', slug: 'electronics', description: 'Phones, laptops, headphones & gadgets' },
    { name: 'Fashion', slug: 'fashion', description: 'Clothing, shoes & accessories' },
    { name: 'Home & Kitchen', slug: 'home-kitchen', description: 'Everything to make your home better' },
    { name: 'Books', slug: 'books', description: 'Bestsellers, classics & technical books' },
  ]);
  console.log(` Inserted ${categories.length} categories`);

  const [electronics, fashion, home, books] = categories;

  // ====== PRODUCTS ======
  const productData = [
    // ----- ELECTRONICS (8) -----
    {
      name: 'Sony WH-1000XM5 Wireless Headphones',
      description: 'Industry-leading noise cancellation with 30-hour battery life. Crystal-clear hands-free calling and lightweight comfortable design for all-day wear.',
      price: 399.99,
      discountPrice: 329.99,
      stock: 45,
      isFeatured: true,
      category: electronics._id,
      images: [img('https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80')],
    },
    {
      name: 'Apple Watch Series 9',
      description: 'Track fitness, monitor heart rate, get notifications. Always-on Retina display, water resistant up to 50m, and a powerful S9 chip.',
      price: 429.0,
      discountPrice: 379.0,
      stock: 32,
      isFeatured: true,
      category: electronics._id,
      images: [img('https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80')],
    },
    {
      name: 'MacBook Pro 14" M3',
      description: 'Apple M3 chip, 16GB RAM, 512GB SSD. Liquid Retina XDR display and up to 22 hours of battery life. Perfect for creators and developers.',
      price: 1999.0,
      stock: 15,
      isFeatured: true,
      category: electronics._id,
      images: [img('https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80')],
    },
    {
      name: 'iPhone 15 Pro',
      description: 'Titanium design, A17 Pro chip, 48MP camera system, and USB-C. The most advanced iPhone ever, in 5 stunning colors.',
      price: 1099.0,
      stock: 28,
      isFeatured: false,
      category: electronics._id,
      images: [img('https://images.unsplash.com/photo-1592286927505-1def25115558?w=800&q=80')],
    },
    {
      name: 'Logitech MX Master 3S Mouse',
      description: 'Ergonomic wireless mouse with quiet clicks, 8K DPI sensor, and customizable buttons. Works on glass and connects to up to 3 devices.',
      price: 99.99,
      discountPrice: 79.99,
      stock: 80,
      isFeatured: false,
      category: electronics._id,
      images: [img('https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80')],
    },
    {
      name: 'Mechanical Gaming Keyboard',
      description: 'RGB backlit mechanical keyboard with hot-swappable switches. Premium PBT keycaps and aluminum frame for a satisfying typing experience.',
      price: 149.99,
      stock: 50,
      isFeatured: false,
      category: electronics._id,
      images: [img('https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80')],
    },
    {
      name: '4K Smart TV 55"',
      description: 'Ultra HD 4K resolution with HDR support. Built-in streaming apps, voice control, and seamless smartphone integration.',
      price: 699.0,
      discountPrice: 549.0,
      stock: 18,
      isFeatured: true,
      category: electronics._id,
      images: [img('https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&q=80')],
    },
    {
      name: 'Wireless Earbuds Pro',
      description: 'Active noise cancellation, transparency mode, and spatial audio. 24-hour battery life with the wireless charging case included.',
      price: 199.0,
      discountPrice: 149.0,
      stock: 65,
      isFeatured: false,
      category: electronics._id,
      images: [img('https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=800&q=80')],
    },

    // ----- FASHION (8) -----
    {
      name: 'Classic Cotton T-Shirt',
      description: 'Premium 100% combed cotton, soft and breathable. Available in multiple colors. Perfect for everyday wear and easy to layer.',
      price: 24.99,
      stock: 200,
      isFeatured: true,
      category: fashion._id,
      images: [img('https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80')],
    },
    {
      name: 'Vintage Denim Jacket',
      description: 'Timeless denim jacket with a relaxed fit. Made from durable cotton denim with classic copper buttons. A wardrobe essential.',
      price: 89.99,
      discountPrice: 64.99,
      stock: 50,
      isFeatured: true,
      category: fashion._id,
      images: [img('https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=800&q=80')],
    },
    {
      name: 'Leather Sneakers',
      description: 'Genuine leather upper, cushioned insole, and rubber outsole for superior comfort and grip. Minimalist design pairs with any outfit.',
      price: 119.0,
      stock: 75,
      isFeatured: false,
      category: fashion._id,
      images: [img('https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80')],
    },
    {
      name: 'Wool Blend Coat',
      description: 'Elegant wool blend coat with a tailored silhouette. Fully lined with deep pockets. Perfect for chilly autumn and winter days.',
      price: 249.0,
      discountPrice: 189.0,
      stock: 30,
      isFeatured: true,
      category: fashion._id,
      images: [img('https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=80')],
    },
    {
      name: 'Slim Fit Chinos',
      description: 'Comfortable stretch chinos with a modern slim fit. Versatile enough for both office and casual wear. Available in five colors.',
      price: 59.99,
      stock: 100,
      isFeatured: false,
      category: fashion._id,
      images: [img('https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=80')],
    },
    {
      name: 'Leather Wallet',
      description: 'Handcrafted full-grain leather wallet with RFID protection. 8 card slots, 2 bill compartments, and a slim profile.',
      price: 49.99,
      discountPrice: 34.99,
      stock: 120,
      isFeatured: false,
      category: fashion._id,
      images: [img('https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=80')],
    },
    {
      name: 'Sunglasses Aviator Style',
      description: 'Classic aviator sunglasses with UV400 protection and polarized lenses. Lightweight metal frame in multiple finishes.',
      price: 79.99,
      stock: 90,
      isFeatured: false,
      category: fashion._id,
      images: [img('https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80')],
    },
    {
      name: 'Backpack Travel Pro',
      description: 'Water-resistant backpack with padded laptop compartment (fits up to 16"), USB charging port, and anti-theft hidden pockets.',
      price: 89.0,
      discountPrice: 59.0,
      stock: 60,
      isFeatured: true,
      category: fashion._id,
      images: [img('https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80')],
    },

    // ----- HOME & KITCHEN (8) -----
    {
      name: 'Programmable Coffee Maker',
      description: 'Brew up to 12 cups with programmable timer. Built-in grinder, thermal carafe keeps coffee hot for hours. Perfect mornings, every time.',
      price: 129.99,
      discountPrice: 99.99,
      stock: 40,
      isFeatured: true,
      category: home._id,
      images: [img('https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80')],
    },
    {
      name: 'Non-Stick Pan Set (3 pieces)',
      description: 'Premium 3-piece non-stick pan set. Dishwasher safe, oven-safe up to 400°F. Even heat distribution and ergonomic handles.',
      price: 79.99,
      stock: 70,
      isFeatured: false,
      category: home._id,
      images: [img('https://images.unsplash.com/photo-1584990347449-a8d6e7b76b97?w=800&q=80')],
    },
    {
      name: 'Stand Mixer Pro',
      description: 'Powerful 5-quart stand mixer with 10 speeds. Comes with dough hook, flat beater, and wire whip. Available in 8 vibrant colors.',
      price: 449.0,
      discountPrice: 349.0,
      stock: 22,
      isFeatured: true,
      category: home._id,
      images: [img('https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80')],
    },
    {
      name: 'Modern Floor Lamp',
      description: 'Sleek arc floor lamp with adjustable height. Warm LED light included, energy efficient. Adds an elegant touch to any living space.',
      price: 159.0,
      stock: 35,
      isFeatured: false,
      category: home._id,
      images: [img('https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80')],
    },
    {
      name: 'Ceramic Dinnerware Set',
      description: 'Elegant 16-piece ceramic dinnerware set, service for 4. Microwave and dishwasher safe. Modern matte finish in neutral tones.',
      price: 119.99,
      discountPrice: 89.99,
      stock: 45,
      isFeatured: false,
      category: home._id,
      images: [img('https://images.unsplash.com/photo-1603199506016-b9a594b593c0?w=800&q=80')],
    },
    {
      name: 'Air Fryer XL',
      description: '6-quart air fryer with 8 preset cooking modes. Fry, roast, bake, and reheat with little to no oil. Easy-clean nonstick basket.',
      price: 149.99,
      discountPrice: 109.99,
      stock: 55,
      isFeatured: true,
      category: home._id,
      images: [img('https://images.unsplash.com/photo-1626497764746-6dc36546b388?w=800&q=80')],
    },
    {
      name: 'Cotton Bed Sheet Set',
      description: '100% Egyptian cotton bed sheet set, 400 thread count. Buttery soft, breathable, and built to last. Available in queen and king sizes.',
      price: 99.0,
      stock: 80,
      isFeatured: false,
      category: home._id,
      images: [img('https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80')],
    },
    {
      name: 'Aromatherapy Candle Set',
      description: 'Set of 3 hand-poured soy candles. Lavender, vanilla, and eucalyptus scents. 40-hour burn time each, in beautiful glass jars.',
      price: 39.99,
      discountPrice: 29.99,
      stock: 150,
      isFeatured: false,
      category: home._id,
      images: [img('https://images.unsplash.com/photo-1602874801006-e26c4ef3a92c?w=800&q=80')],
    },

    // ----- BOOKS (8) -----
    {
      name: 'Atomic Habits',
      description: 'James Clear\'s bestselling guide to building good habits and breaking bad ones. Tiny changes, remarkable results.',
      price: 27.0,
      discountPrice: 18.99,
      stock: 100,
      isFeatured: true,
      category: books._id,
      images: [img('https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80')],
    },
    {
      name: 'The Pragmatic Programmer',
      description: 'From journeyman to master. Andrew Hunt and David Thomas\'s essential guide for software developers — 20th anniversary edition.',
      price: 49.99,
      discountPrice: 34.99,
      stock: 40,
      isFeatured: true,
      category: books._id,
      images: [img('https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&q=80')],
    },
    {
      name: 'JavaScript: The Good Parts',
      description: 'Douglas Crockford\'s classic book on JavaScript. Discover the elegant subset of JS that\'s reliable, readable, and maintainable.',
      price: 29.99,
      stock: 25,
      isFeatured: false,
      category: books._id,
      images: [img('https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=80')],
    },
    {
      name: 'Clean Code',
      description: 'Robert C. Martin\'s handbook of agile software craftsmanship. A must-read for every serious programmer.',
      price: 44.99,
      discountPrice: 32.99,
      stock: 35,
      isFeatured: true,
      category: books._id,
      images: [img('https://images.unsplash.com/photo-1589998059171-988d887df646?w=800&q=80')],
    },
    {
      name: 'Sapiens: A Brief History of Humankind',
      description: 'Yuval Noah Harari\'s sweeping narrative of how Homo sapiens came to dominate the planet. A New York Times bestseller.',
      price: 24.99,
      stock: 60,
      isFeatured: false,
      category: books._id,
      images: [img('https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800&q=80')],
    },
    {
      name: 'The Midnight Library',
      description: 'Matt Haig\'s captivating novel about all the choices that go into a life well lived. A reminder that it\'s never too late.',
      price: 19.99,
      discountPrice: 14.99,
      stock: 90,
      isFeatured: false,
      category: books._id,
      images: [img('https://images.unsplash.com/photo-1535905557558-afc4877a26fc?w=800&q=80')],
    },
    {
      name: 'Designing Data-Intensive Applications',
      description: 'Martin Kleppmann\'s deep dive into the principles of building reliable, scalable, and maintainable systems. The reference for backend engineers.',
      price: 59.99,
      stock: 30,
      isFeatured: true,
      category: books._id,
      images: [img('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&q=80')],
    },
    {
      name: 'Deep Work',
      description: 'Cal Newport\'s rules for focused success in a distracted world. Master the skill that\'s becoming increasingly rare and valuable.',
      price: 22.99,
      discountPrice: 16.99,
      stock: 75,
      isFeatured: false,
      category: books._id,
      images: [img('https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80')],
    },
  ];

  // Add unique slugs based on name + index to avoid collisions
  const products = await Product.insertMany(
    productData.map((p, i) => ({
      ...p,
      slug: p.name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/--+/g, '-') + '-' + (Date.now() + i),
    }))
  );

  console.log(` Inserted ${products.length} products`);
  console.log(`    Electronics: ${products.filter(p => p.category.equals(electronics._id)).length}`);
  console.log(`    Fashion:     ${products.filter(p => p.category.equals(fashion._id)).length}`);
  console.log(`    Home:        ${products.filter(p => p.category.equals(home._id)).length}`);
  console.log(`    Books:       ${products.filter(p => p.category.equals(books._id)).length}`);
  console.log(`    Featured:    ${products.filter(p => p.isFeatured).length}`);
  console.log(`    With sale:   ${products.filter(p => p.discountPrice > 0).length}`);

  console.log('\n Seeding complete!');
  console.log('Now register a user at /register, then run:');
  console.log('  node scripts/makeAdmin.js your-email@example.com');
  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });