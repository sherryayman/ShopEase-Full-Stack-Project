import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { requireAuth } from '@/lib/apiAuth';
import { uploadImage } from '@/lib/cloudinary';
import { slugify } from '@/lib/utils';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);

    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const minPrice = parseFloat(searchParams.get('minPrice')) || 0;
    const maxPrice = parseFloat(searchParams.get('maxPrice')) || Number.MAX_SAFE_INTEGER;
    const inStock = searchParams.get('inStock') === 'true';
    const featured = searchParams.get('featured') === 'true';
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 12;
    const sort = searchParams.get('sort') || '-createdAt';

    const query = { isActive: true };

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    if (category) {
      const cat = await Category.findOne({
        $or: [{ slug: category }, { _id: category.match(/^[0-9a-fA-F]{24}$/) ? category : null }],
      });
      if (cat) query.category = cat._id;
    }

    query.price = { $gte: minPrice, $lte: maxPrice };

    if (inStock) query.stock = { $gt: 0 };
    if (featured) query.isFeatured = true;

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Product.countDocuments(query),
    ]);

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('Products GET error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request) {
  const { session, error } = await requireAuth(['admin', 'seller']);
  if (error) return error;

  try {
    const formData = await request.formData();
    const name = formData.get('name');
    const description = formData.get('description');
    const price = parseFloat(formData.get('price'));
    const discountPrice = parseFloat(formData.get('discountPrice')) || 0;
    const stock = parseInt(formData.get('stock'));
    const category = formData.get('category');
    const isFeatured = formData.get('isFeatured') === 'true';
    const imageFiles = formData.getAll('images');

    if (!name || !description || !price || !category) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const images = [];
    for (const file of imageFiles) {
      if (file && file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const uploaded = await uploadImage(buffer, 'products');
        images.push(uploaded);
      }
    }

    if (images.length === 0) {
      return NextResponse.json({ error: 'At least one image is required' }, { status: 400 });
    }

    await connectDB();

    const slug = `${slugify(name)}-${Date.now()}`;

    const product = await Product.create({
      name,
      slug,
      description,
      price,
      discountPrice,
      stock,
      category,
      seller: session.user.id,
      isFeatured: session.user.role === 'admin' ? isFeatured : false,
      images,
    });

    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    console.error('Product POST error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
