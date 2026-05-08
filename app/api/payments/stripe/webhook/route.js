import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { sendEmail, orderConfirmationTemplate } from '@/services/emailService';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!stripe) {
    return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 });
  }

  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const stripeSession = event.data.object;
    const orderId = stripeSession.metadata?.orderId;

    if (!orderId) {
      return NextResponse.json({ received: true });
    }

    try {
      await connectDB();
      const order = await Order.findById(orderId).populate('user', 'email');
      if (!order || order.isPaid) {
        return NextResponse.json({ received: true });
      }

      order.isPaid = true;
      order.paidAt = new Date();
      order.status = 'processing';
      order.paymentResult = {
        id: stripeSession.id,
        status: stripeSession.payment_status,
        paidAt: new Date(),
      };
      await order.save();

      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity },
        });
      }

      const emailTo = order.user?.email || order.guestEmail;
      if (emailTo) {
        sendEmail({
          to: emailTo,
          subject: `Payment Received - Order #${order._id}`,
          html: orderConfirmationTemplate(order),
        }).catch(console.error);
      }
    } catch (err) {
      console.error('Webhook handling error:', err);
      return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
