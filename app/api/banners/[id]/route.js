import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Banner from '@/models/Banner';
import { requireAuth } from '@/lib/apiAuth';
import { deleteImage } from '@/lib/cloudinary';

export async function PUT(request, { params }) {
  const { error } = await requireAuth(['admin']);
  if (error) return error;
  try {
    const body = await request.json();
    await connectDB();
    const banner = await Banner.findByIdAndUpdate(params.id, body, { new: true });
    return NextResponse.json(banner);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { error } = await requireAuth(['admin']);
  if (error) return error;
  try {
    await connectDB();
    const banner = await Banner.findById(params.id);
    if (banner?.image?.publicId) await deleteImage(banner.image.publicId);
    await Banner.findByIdAndDelete(params.id);
    return NextResponse.json({ message: 'Deleted' });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
