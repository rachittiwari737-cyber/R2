'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { OrderFlowClient } = require('../src/client');
const { isAllowedBffRoute, normalizeOrderSummary, handleCheckoutSubmit } = require('../src/bff');

test('BFF route allowlist matches OrderFlow producer routes and blocks webhook/internal', () => {
  assert.equal(isAllowedBffRoute('GET', '/health'), true);
  assert.equal(isAllowedBffRoute('POST', '/auth/login'), true);
  assert.equal(isAllowedBffRoute('GET', '/products'), true);
  assert.equal(isAllowedBffRoute('POST', '/orders/ord_123/cancel'), true);
  assert.equal(isAllowedBffRoute('POST', '/billing/subscribe'), true);
  assert.equal(isAllowedBffRoute('POST', '/billing/webhook'), false);
  assert.equal(isAllowedBffRoute('DELETE', '/orders'), false);
});

test('OrderFlowClient calls producer routes with auth and idempotency headers', async () => {
  const calls = [];
  const mockFetch = async (url, init) => {
    calls.push({ url, init });
    if (url.endsWith('/auth/login')) {
      return { ok: true, status: 200, json: async () => ({ token: 'tok_123', user: { id: 'u1' } }) };
    }
    return {
      ok: true,
      status: 201,
      json: async () => ({
        duplicate: false,
        order: { id: 'o1', status: 'pending', currency: 'USD', totalMinor: 2500, items: [{ productId: 'p1' }] },
      }),
    };
  };

  const client = new OrderFlowClient({ baseUrl: 'http://api.local', fetchImpl: mockFetch });
  await client.login('dev@example.com', 'password123');
  const checkout = await handleCheckoutSubmit(client, [{ productId: 'p1', quantity: 1 }], {
    idempotencyKey: 'idem-web-1',
  });

  assert.equal(checkout.duplicate, false);
  assert.deepEqual(checkout.order, {
    id: 'o1',
    status: 'pending',
    currency: 'USD',
    totalMinor: 2500,
    couponCode: null,
    itemCount: 1,
  });
  assert.equal(calls[1].init.headers.authorization, 'Bearer tok_123');
  assert.equal(calls[1].init.headers['idempotency-key'], 'idem-web-1');
});

test('normalizeOrderSummary rejects malformed producer response', () => {
  assert.throws(() => normalizeOrderSummary(null), /Invalid order contract/);
});
