'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { OrderFlowClient } = require('../src/client');
const { buildInvoiceDownloadUrl, isAllowedBffRoute, normalizeInvoice } = require('../src/bff');
const { createConsumerRouter } = require('../src/routes/proxy');

test('normalizeInvoice maps expected consumer fields', () => {
  const normalized = normalizeInvoice({
    invoiceId: 'inv_123',
    orderId: 'ord_123',
    status: 'paid',
    currency: 'USD',
    totalMinor: 4999,
    issuedAt: '2026-12-27T00:00:00.000Z',
  });
  assert.equal(normalized.id, 'inv_123');
  assert.equal(normalized.totalMinor, 4999);
});

test('new invoice and notes routes are allowlisted and registered', async () => {
  assert.equal(isAllowedBffRoute('POST', '/orders/abc/notes'), true);
  assert.equal(isAllowedBffRoute('GET', '/billing/invoices'), true);
  assert.equal(isAllowedBffRoute('GET', '/orders/export'), true);

  const client = new OrderFlowClient({
    baseUrl: 'https://api.example.test',
    fetchImpl: async () => ({ ok: true, json: async () => ({ invoices: [] }) }),
  });
  const router = createConsumerRouter(client);
  assert.ok(router.routes.some((r) => r.method === 'POST' && r.path === '/orders/:id/notes'));
  assert.ok(router.routes.some((r) => r.method === 'GET' && r.path === '/orders/export'));
  assert.match(buildInvoiceDownloadUrl('https://api.example.test/', 'inv_1'), /\/billing\/invoices\/inv_1\/pdf$/);
});
