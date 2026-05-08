import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import Product from '@/models/Product';
import User from '@/models/User';

export async function POST(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const order = await Order.findById(params.id);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const isAdmin = session.user.role === 'admin';
    const isOwner = order.user?.toString() === session.user.id;
    if (!isAdmin && !isOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!['pending', 'processing'].includes(order.status)) {
      return NextResponse.json(
        { error: `Cannot cancel a ${order.status} order` },
        { status: 400 }
      );
    }

    order.status = 'cancelled';
    await order.save();

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }

    if (order.paymentMethod === 'wallet' && order.isPaid && order.user) {
      await User.findByIdAndUpdate(order.user, {
        $inc: { walletBalance: order.totalPrice },
      });
    }

    return NextResponse.json({ message: 'Order cancelled', order });
  } catch (err) {
    console.error('Cancel order error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
