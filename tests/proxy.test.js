'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createConsumerRouter } = require('../src/routes/proxy');
const { renderOrderCardHtml, createCheckoutController } = require('../src/views/order-card');

test('consumer router registers matched routes and intentional mismatch routes', () => {
  const router = createConsumerRouter({});
  const pairs = router.routes.map((r) => `${r.method} ${r.path}`);
  assert.ok(pairs.includes('GET /orders'));
  assert.ok(pairs.includes('POST /orders/:id/cancel'));
  assert.ok(pairs.includes('DELETE /orders/:id'));
  assert.ok(pairs.includes('GET /billing/invoices'));
});

test('renderOrderCardHtml outputs order summary fields', () => {
  const html = renderOrderCardHtml({
    id: 'ord_1',
    status: 'paid',
    currency: 'USD',
    totalMinor: 1999,
    couponCode: 'WELCOME10',
    customerNote: 'Leave at door',
  });
  assert.match(html, /ord_1/);
  assert.match(html, /19\.99/);
});

test('checkout controller stores latest order on submit', async () => {
  const mockClient = {
    createOrder: async () => ({ duplicate: false, order: { id: 'o-1', status: 'pending' } }),
  };
  const ctrl = createCheckoutController(mockClient);
  await ctrl.submit([{ productId: 'p1', quantity: 1 }]);
  assert.equal(ctrl.getState().latestOrder.id, 'o-1');
});
