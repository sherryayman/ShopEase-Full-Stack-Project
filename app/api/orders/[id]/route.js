import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';

export async function GET(request, { params }) {
  try {
    await connectDB();
    const order = await Order.findById(params.id).populate('user', 'name email');
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const session = await getServerSession(authOptions);

    const isAdmin = session?.user?.role === 'admin';
    const isOwner = session && order.user?._id.toString() === session.user.id;

    if (!isAdmin && !isOwner) {
      if (!order.guestEmail) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    return NextResponse.json(order);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { status } = await request.json();
    const allowed = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findById(params.id).populate('user', 'email');
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const oldStatus = order.status;
    order.status = status;
    if (status === 'delivered') {
      order.deliveredAt = new Date();
      if (order.paymentMethod === 'cod') {
        order.isPaid = true;
        order.paidAt = new Date();
      }
    }
    await order.save();

    if (oldStatus !== status) {
      const { sendEmail, orderStatusUpdateTemplate } = await import(
        '@/services/emailService'
      );
      const emailTo = order.user?.email || order.guestEmail;
      if (emailTo) {
        sendEmail({
          to: emailTo,
          subject: `Order Update: ${status} - #${order._id}`,
          html: orderStatusUpdateTemplate(order, status),
        }).catch(console.error);
      }
    }

    return NextResponse.json(order);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
