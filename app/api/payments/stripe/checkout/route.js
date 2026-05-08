import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import { stripe } from '@/lib/stripe';

export async function POST(request) {
  try {
    if (!stripe) {
      return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 });
    }

    const { orderId } = await request.json();
    if (!orderId) {
      return NextResponse.json({ error: 'orderId required' }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    if (order.isPaid) {
      return NextResponse.json({ error: 'Order already paid' }, { status: 400 });
    }

    const baseUrl = process.env.NEXTAUTH_URL;

    const lineItems = order.items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.name,
          images: item.image ? [item.image] : [],
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));

    if (order.taxPrice > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: { name: 'Tax' },
          unit_amount: Math.round(order.taxPrice * 100),
        },
        quantity: 1,
      });
    }
    if (order.shippingPrice > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: { name: 'Shipping' },
          unit_amount: Math.round(order.shippingPrice * 100),
        },
        quantity: 1,
      });
    }

    const sessionStripe = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: lineItems,
      customer_email: order.user ? undefined : order.guestEmail,
      success_url: `${baseUrl}/orders/${order._id}/confirmation?paid=true`,
      cancel_url: `${baseUrl}/orders/${order._id}/pay?cancelled=true`,
      metadata: {
        orderId: order._id.toString(),
      },
    });

    order.paymentResult = { id: sessionStripe.id, status: 'pending' };
    await order.save();

    return NextResponse.json({ url: sessionStripe.url });
  } catch (err) {
    console.error('Stripe checkout error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
