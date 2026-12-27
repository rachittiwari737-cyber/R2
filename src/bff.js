'use strict';

/**
 * Consumer BFF proxy allowlist & request adapters matching `gng/src/routes/api.js`.
 */

const ALLOWED_BACKEND_ROUTES = Object.freeze([
  { method: 'GET', path: '/health', auth: false },
  { method: 'POST', path: '/auth/login', auth: false },
  { method: 'GET', path: '/products', auth: false },
  { method: 'GET', path: '/orders', auth: true },
  { method: 'POST', path: '/orders', auth: true },
  { method: 'POST', path: '/orders/:id/cancel', auth: true },
  { method: 'POST', path: '/orders/:id/refund', auth: true },
  { method: 'POST', path: '/billing/subscribe', auth: true },
]);

function normalizeOrderSummary(order) {
  if (!order || typeof order !== 'object') {
    throw new Error('Invalid order contract from producer API');
  }
  return {
    id: String(order.id),
    status: String(order.status),
    currency: String(order.currency || 'USD'),
    totalMinor: Number(order.totalMinor ?? 0),
    couponCode: order.couponCode || null,
    itemCount: Array.isArray(order.items) ? order.items.length : 0,
  };
}

function isAllowedBffRoute(method, path) {
  const m = String(method || '').toUpperCase();
  const clean = String(path || '').split('?')[0];
  return ALLOWED_BACKEND_ROUTES.some((route) => {
    if (route.method !== m) return false;
    const regex = new RegExp('^' + route.path.replace(/:[^/]+/g, '[^/]+') + '$');
    return regex.test(clean);
  });
}

async function handleCheckoutSubmit(client, cartItems, { couponCode = null, idempotencyKey = null } = {}) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new Error('Cart is empty');
  }
  const items = cartItems.map((entry) => ({
    productId: entry.productId,
    quantity: entry.quantity,
  }));
  const res = await client.createOrder({ items, couponCode, idempotencyKey });
  return {
    duplicate: Boolean(res.duplicate),
    order: normalizeOrderSummary(res.order),
  };
}

module.exports = {
  ALLOWED_BACKEND_ROUTES,
  normalizeOrderSummary,
  isAllowedBffRoute,
  handleCheckoutSubmit,
};
