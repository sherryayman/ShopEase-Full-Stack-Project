import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Banner from '@/models/Banner';
import { requireAuth } from '@/lib/apiAuth';
import { uploadImage } from '@/lib/cloudinary';

export async function GET() {
  await connectDB();
  const banners = await Banner.find().sort('order');
  return NextResponse.json(banners);
}

export async function POST(request) {
  const { error } = await requireAuth(['admin']);
  if (error) return error;

  try {
    const formData = await request.formData();
    const title = formData.get('title');
    const subtitle = formData.get('subtitle');
    const link = formData.get('link');
    const position = formData.get('position');
    const imageFile = formData.get('image');

    if (!title || !imageFile) {
      return NextResponse.json({ error: 'Title and image are required' }, { status: 400 });
    }

    const buffer = Buffer.from(await imageFile.arrayBuffer());
    const image = await uploadImage(buffer, 'banners');

    await connectDB();
    const banner = await Banner.create({ title, subtitle, link, position, image });
    return NextResponse.json(banner, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
