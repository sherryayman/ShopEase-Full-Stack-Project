export async function createOrder(orderData) {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData),
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Failed');
  return res.json();
}

export async function fetchMyOrders() {
  const res = await fetch('/api/orders/me', { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function fetchOrder(id) {
  const res = await fetch(`/api/orders/${id}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function cancelOrder(id) {
  const res = await fetch(`/api/orders/${id}/cancel`, { method: 'POST' });
  if (!res.ok) throw new Error((await res.json()).error || 'Failed');
  return res.json();
}
