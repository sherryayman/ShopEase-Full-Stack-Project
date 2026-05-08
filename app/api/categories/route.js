import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Category from '@/models/Category';
import { requireAuth } from '@/lib/apiAuth';
import { slugify } from '@/lib/utils';

export async function GET() {
  try {
    await connectDB();
    const categories = await Category.find({ isActive: true }).sort('name');
    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request) {
  const { error } = await requireAuth(['admin']);
  if (error) return error;

  try {
    const { name, description } = await request.json();

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    await connectDB();

    const slug = slugify(name);
    const exists = await Category.findOne({ slug });
    if (exists) {
      return NextResponse.json({ error: 'Category already exists' }, { status: 409 });
    }

    const category = await Category.create({ name, slug, description });
    return NextResponse.json(category, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
