import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendEmail({ to, subject, html }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('Email not configured - skipping send');
    return { success: false, error: 'Email not configured' };
  }
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Email error:', error);
    return { success: false, error: error.message };
  }
}

const baseEmailWrapper = (content) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; background: #f8f9fa;">
    <div style="background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
      <h1 style="color: #0d6efd; margin-top: 0;">🛍️ ShopEase</h1>
      ${content}
    </div>
    <p style="text-align: center; color: #6c757d; font-size: 12px; margin-top: 20px;">
      © ${new Date().getFullYear()} ShopEase. All rights reserved.
    </p>
  </div>
`;

export function verificationEmailTemplate(name, link) {
  return baseEmailWrapper(`
    <h2>Welcome, ${name}!</h2>
    <p>Thank you for registering. Please confirm your email by clicking the button below:</p>
    <p style="text-align: center;">
      <a href="${link}"
         style="display: inline-block; background: #0d6efd; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; margin: 20px 0;">
        Verify Email
      </a>
    </p>
    <p style="font-size: 12px; color: #6c757d;">
      Or copy this link: ${link}
    </p>
    <p>This link expires in 24 hours.</p>
  `);
}

export function orderConfirmationTemplate(order) {
  const itemsHtml = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 8px;">${item.name} × ${item.quantity}</td>
          <td style="padding: 8px; text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
      `
    )
    .join('');

  return baseEmailWrapper(`
    <h2>Order Confirmed! 🎉</h2>
    <p>Hi ${order.shippingAddress.fullName},</p>
    <p>Your order <strong>#${order._id}</strong> has been received.</p>
    <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
      ${itemsHtml}
      <tr style="border-top: 2px solid #0d6efd;">
        <td style="padding: 8px;"><strong>Total</strong></td>
        <td style="padding: 8px; text-align: right;"><strong>$${order.totalPrice.toFixed(2)}</strong></td>
      </tr>
    </table>
    <p>We'll send you another email once it ships.</p>
    <p style="text-align: center;">
      <a href="${process.env.NEXTAUTH_URL}/orders/${order._id}"
         style="display: inline-block; background: #0d6efd; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px;">
        View Order
      </a>
    </p>
  `);
}

export function orderStatusUpdateTemplate(order, newStatus) {
  const messages = {
    processing: {
      title: 'Your order is being processed 📦',
      body: 'Great news! We\'re packing your items and they\'ll be shipped soon.',
    },
    shipped: {
      title: 'Your order has shipped! 🚚',
      body: 'Your order is on its way. You\'ll receive it soon.',
    },
    delivered: {
      title: 'Your order has been delivered! ✅',
      body: 'We hope you enjoy your purchase. Don\'t forget to leave a review!',
    },
    cancelled: {
      title: 'Your order has been cancelled ❌',
      body: 'If you paid online, a refund will be processed within 5-7 business days.',
    },
  };

  const msg = messages[newStatus] || {
    title: 'Order update',
    body: `Your order status has been updated to ${newStatus}.`,
  };

  return baseEmailWrapper(`
    <h2>${msg.title}</h2>
    <p>Hi ${order.shippingAddress.fullName},</p>
    <p>${msg.body}</p>
    <p><strong>Order ID:</strong> #${order._id}</p>
    <p style="text-align: center;">
      <a href="${process.env.NEXTAUTH_URL}/orders/${order._id}"
         style="display: inline-block; background: #0d6efd; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px;">
        Track Order
      </a>
    </p>
  `);
}
