import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import Order from '@/models/Order';
import { requireAuth } from '@/lib/apiAuth';

export async function GET() {
  const { session, error } = await requireAuth(['seller', 'admin']);
  if (error) return error;

  try {
    await connectDB();
    const sellerId = session.user.id;

    const [totalProducts, lowStock, myProducts] = await Promise.all([
      Product.countDocuments({ seller: sellerId }),
      Product.countDocuments({ seller: sellerId, stock: { $lte: 5 } }),
      Product.find({ seller: sellerId }).select('_id'),
    ]);

    const productIds = myProducts.map((p) => p._id);

    const orders = await Order.find({ 'items.product': { $in: productIds } })
      .sort('-createdAt')
      .limit(10);

    const totalOrders = await Order.countDocuments({ 'items.product': { $in: productIds } });

    const revenueAgg = await Order.aggregate([
      { $match: { isPaid: true, 'items.product': { $in: productIds } } },
      { $unwind: '$items' },
      { $match: { 'items.product': { $in: productIds } } },
      {
        $group: {
          _id: null,
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
    ]);

    return NextResponse.json({
      totalProducts,
      lowStock,
      totalOrders,
      revenue: revenueAgg[0]?.revenue || 0,
      recentOrders: orders,
    });
  } catch (err) {
    console.error('Seller stats error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
