import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import Product from '@/models/Product';
import User from '@/models/User';
import { requireAuth } from '@/lib/apiAuth';

export async function GET() {
  const { error } = await requireAuth(['admin']);
  if (error) return error;

  try {
    await connectDB();

    const [
      totalUsers,
      totalProducts,
      totalOrders,
      pendingOrders,
      revenueAgg,
      recentOrders,
      lowStockProducts,
      monthlySalesAgg,
    ] = await Promise.all([
      User.countDocuments({ isDeleted: false }),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      Order.aggregate([
        { $match: { isPaid: true } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Order.find()
        .populate('user', 'name email')
        .sort('-createdAt')
        .limit(5),
      Product.find({ isActive: true, stock: { $lte: 5 } })
        .sort('stock')
        .limit(5),
      Order.aggregate([
        {
          $match: {
            isPaid: true,
            paidAt: {
              $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
            },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$paidAt' } },
            total: { $sum: '$totalPrice' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return NextResponse.json({
      totalUsers,
      totalProducts,
      totalOrders,
      pendingOrders,
      totalRevenue: revenueAgg[0]?.total || 0,
      recentOrders,
      lowStockProducts,
      monthlySales: monthlySalesAgg,
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
