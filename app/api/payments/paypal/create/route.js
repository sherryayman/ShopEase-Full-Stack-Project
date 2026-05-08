import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import { paypalClient, paypal } from '@/lib/paypal';

export async function POST(request) {
  try {
    if (!paypalClient) {
      return NextResponse.json({ error: 'PayPal not configured' }, { status: 500 });
    }

    const { orderId } = await request.json();
    await connectDB();
    const order = await Order.findById(orderId);
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    const ppRequest = new paypal.orders.OrdersCreateRequest();
    ppRequest.prefer('return=representation');
    ppRequest.requestBody({
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: order._id.toString(),
          amount: {
            currency_code: 'USD',
            value: order.totalPrice.toFixed(2),
          },
        },
      ],
    });

    const response = await paypalClient.execute(ppRequest);
    return NextResponse.json({ id: response.result.id });
  } catch (err) {
    console.error('PayPal create error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
