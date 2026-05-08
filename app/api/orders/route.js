import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import Product from '@/models/Product';
import User from '@/models/User';
import { calculateOrderTotals } from '@/lib/pricing';
import { sendEmail, orderConfirmationTemplate } from '@/services/emailService';

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    const { items, shippingAddress, paymentMethod, guestEmail, notes } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }
    if (!shippingAddress?.fullName || !shippingAddress?.street) {
      return NextResponse.json({ error: 'Shipping address required' }, { status: 400 });
    }
    if (!session && !guestEmail) {
      return NextResponse.json({ error: 'Email is required for guest checkout' }, { status: 400 });
    }
    if (paymentMethod === 'wallet' && !session) {
      return NextResponse.json({ error: 'Login required for wallet' }, { status: 401 });
    }

    await connectDB();

    const productIds = items.map((i) => i.product);
    const dbProducts = await Product.find({ _id: { $in: productIds } });

    const verifiedItems = [];
    for (const item of items) {
      const product = dbProducts.find((p) => p._id.toString() === item.product);
      if (!product) {
        return NextResponse.json(
          { error: `Product not found: ${item.name}` },
          { status: 400 }
        );
      }
      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name}` },
          { status: 400 }
        );
      }
      const realPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
      verifiedItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0]?.url,
        price: realPrice,
        quantity: item.quantity,
      });
    }

    const totals = calculateOrderTotals(verifiedItems);

    if (paymentMethod === 'wallet') {
      const user = await User.findById(session.user.id);
      if (user.walletBalance < totals.totalPrice) {
        return NextResponse.json(
          { error: 'Insufficient wallet balance' },
          { status: 400 }
        );
      }
      user.walletBalance -= totals.totalPrice;
      await user.save();
    }

    const orderDoc = {
      user: session?.user?.id,
      guestEmail: !session ? guestEmail : undefined,
      items: verifiedItems,
      shippingAddress,
      paymentMethod,
      ...totals,
      notes,
      isPaid: paymentMethod === 'wallet',
      paidAt: paymentMethod === 'wallet' ? new Date() : undefined,
      status: paymentMethod === 'wallet' ? 'processing' : 'pending',
    };

    const order = await Order.create(orderDoc);

    if (paymentMethod === 'stripe') {
      try {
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

        if (totals.taxPrice > 0) {
          lineItems.push({
            price_data: {
              currency: 'usd',
              product_data: { name: 'Tax' },
              unit_amount: Math.round(totals.taxPrice * 100),
            },
            quantity: 1,
          });
        }
        if (totals.shippingPrice > 0) {
          lineItems.push({
            price_data: {
              currency: 'usd',
              product_data: { name: 'Shipping' },
              unit_amount: Math.round(totals.shippingPrice * 100),
            },
            quantity: 1,
          });
        }

        const { stripe } = await import('@/lib/stripe');
        if (!stripe) {
          return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 });
        }
        const stripeSession = await stripe.checkout.sessions.create({
          mode: 'payment',
          payment_method_types: ['card'],
          line_items: lineItems,
          customer_email: session?.user?.email || guestEmail,
          success_url: `${baseUrl}/orders/${order._id}/confirmation?paid=true`,
          cancel_url: `${baseUrl}/cart?cancelled=true`,
          metadata: { orderId: order._id.toString() },
        });

        order.paymentResult = { id: stripeSession.id, status: 'pending' };
        await order.save();

        return NextResponse.json({ order, checkoutUrl: stripeSession.url });
      } catch (err) {
        console.error('Stripe session error:', err);
        return NextResponse.json({ error: 'Payment setup failed' }, { status: 500 });
      }
    }

    for (const item of verifiedItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    const emailTo = session?.user?.email || guestEmail;
    if (emailTo) {
      sendEmail({
        to: emailTo,
        subject: `Order Confirmation #${order._id}`,
        html: orderConfirmationTemplate(order),
      }).catch(console.error);
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error('Create order error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const query = {};
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('user', 'name email')
      .sort('-createdAt')
      .limit(100);

    return NextResponse.json(orders);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
