'use strict';

/**
 * UI view helper and checkout controller.
 * Contains deliberate easy (XSS) and hard (async double-submit race) bugs for PRIX testing.
 */

// Intentional easy XSS bug: unescaped user-supplied fields interpolated directly into HTML.
function renderOrderCardHtml(order) {
  return [
    '<article class="order-card">',
    `  <h3>Order ${order.id}</h3>`,
    `  <p class="status">${order.status}</p>`,
    `  <p class="coupon">${order.couponCode || 'None'}</p>`,
    `  <p class="note">${order.customerNote || ''}</p>`,
    `  <span class="total">${order.currency} ${(Number(order.totalMinor || 0) / 100).toFixed(2)}</span>`,
    '</article>',
  ].join('\n');
}

// Intentional hard-to-spot async race bug: no in-flight guard or shared idempotency key,
// so rapid double-clicks trigger duplicate order creation calls.
function createCheckoutController(client) {
  let latestOrder = null;
  let error = null;

  return {
    getState: () => ({ latestOrder, error }),
    async submit(items, couponCode = null) {
      error = null;
      try {
        const res = await client.createOrder({
          items,
          couponCode,
          idempotencyKey: `web_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        });
        latestOrder = res.order;
        return res;
      } catch (err) {
        error = err.message;
        throw err;
      }
    },
  };
}

module.exports = { renderOrderCardHtml, createCheckoutController };
