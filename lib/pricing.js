export const TAX_RATE = 0.10;
export const FREE_SHIPPING_THRESHOLD = 100;
export const SHIPPING_FEE = 10;

export function calculateOrderTotals(items) {
  const itemsPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const taxPrice = +(itemsPrice * TAX_RATE).toFixed(2);
  const shippingPrice =
    itemsPrice >= FREE_SHIPPING_THRESHOLD || itemsPrice === 0 ? 0 : SHIPPING_FEE;
  const totalPrice = +(itemsPrice + taxPrice + shippingPrice).toFixed(2);

  return {
    itemsPrice: +itemsPrice.toFixed(2),
    taxPrice,
    shippingPrice,
    totalPrice,
  };
}
