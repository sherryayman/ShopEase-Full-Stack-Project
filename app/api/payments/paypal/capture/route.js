import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { paypalClient, paypal } from '@/lib/paypal';

export async function POST(request) {
  try {
    if (!paypalClient) {
      return NextResponse.json({ error: 'PayPal not configured' }, { status: 500 });
    }

    const { orderId, paypalOrderId } = await request.json();
    await connectDB();
    const order = await Order.findById(orderId);
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    const captureReq = new paypal.orders.OrdersCaptureRequest(paypalOrderId);
    captureReq.requestBody({});
    const capture = await paypalClient.execute(captureReq);

    if (capture.result.status === 'COMPLETED') {
      order.isPaid = true;
      order.paidAt = new Date();
      order.status = 'processing';
      order.paymentResult = {
        id: paypalOrderId,
        status: 'completed',
        paidAt: new Date(),
      };
      await order.save();

      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity },
        });
      }

      return NextResponse.json({ success: true, order });
    }

    return NextResponse.json({ error: 'Payment not completed' }, { status: 400 });
  } catch (err) {
    console.error('PayPal capture error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
