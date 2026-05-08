import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subtitle: String,
    image: {
      url: String,
      publicId: String,
    },
    link: { type: String, default: '/products' },
    position: {
      type: String,
      enum: ['hero', 'middle', 'sidebar'],
      default: 'hero',
    },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Banner || mongoose.model('Banner', bannerSchema);
