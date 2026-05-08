import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Category from '@/models/Category';
import { requireAuth } from '@/lib/apiAuth';
import { slugify } from '@/lib/utils';

export async function PUT(request, { params }) {
  const { error } = await requireAuth(['admin']);
  if (error) return error;

  try {
    const { name, description, isActive } = await request.json();
    await connectDB();

    const updateData = { description, isActive };
    if (name) {
      updateData.name = name;
      updateData.slug = slugify(name);
    }

    const category = await Category.findByIdAndUpdate(params.id, updateData, { new: true });
    return NextResponse.json(category);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { error } = await requireAuth(['admin']);
  if (error) return error;

  try {
    await connectDB();
    await Category.findByIdAndDelete(params.id);
    return NextResponse.json({ message: 'Category deleted' });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
