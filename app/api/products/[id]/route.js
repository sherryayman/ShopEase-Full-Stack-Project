import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import { requireAuth } from '@/lib/apiAuth';
import { deleteImage, uploadImage } from '@/lib/cloudinary';

export async function GET(request, { params }) {
  try {
    await connectDB();
    const isObjectId = params.id.match(/^[0-9a-fA-F]{24}$/);

    const product = await Product.findOne(
      isObjectId ? { _id: params.id } : { slug: params.id }
    )
      .populate('category', 'name slug')
      .populate('seller', 'name')
      .populate('reviews.user', 'name');

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  const { session, error } = await requireAuth(['admin', 'seller']);
  if (error) return error;

  try {
    await connectDB();
    const product = await Product.findById(params.id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (session.user.role === 'seller' && product.seller?.toString() !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const formData = await request.formData();

    const fields = ['name', 'description', 'price', 'discountPrice', 'stock', 'category'];
    fields.forEach((field) => {
      const val = formData.get(field);
      if (val !== null) {
        product[field] = ['price', 'discountPrice', 'stock'].includes(field)
          ? parseFloat(val)
          : val;
      }
    });

    const newFiles = formData.getAll('images');
    for (const file of newFiles) {
      if (file && file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const uploaded = await uploadImage(buffer, 'products');
        product.images.push(uploaded);
      }
    }

    await product.save();
    return NextResponse.json(product);
  } catch (err) {
    console.error('Product update error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { session, error } = await requireAuth(['admin', 'seller']);
  if (error) return error;

  try {
    await connectDB();
    const product = await Product.findById(params.id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (session.user.role === 'seller' && product.seller?.toString() !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    for (const img of product.images) {
      await deleteImage(img.publicId);
    }

    await product.deleteOne();
    return NextResponse.json({ message: 'Product deleted' });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
