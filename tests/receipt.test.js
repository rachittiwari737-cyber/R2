'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { renderReceiptPreviewHtml, resolvePostCheckoutRedirect } = require('../src/views/receipt-html');

test('renderReceiptPreviewHtml renders receipt heading and line items', () => {
  const html = renderReceiptPreviewHtml(
    {
      orderId: 'ord_42',
      customerName: 'Alex',
      note: 'Fragile',
      items: [{ name: 'Keyboard', quantity: 1, unitPriceMinor: 8900 }],
    },
    'https://support.example.test/help',
  );
  assert.match(html, /ord_42/);
  assert.match(html, /Keyboard/);
});

test('resolvePostCheckoutRedirect preserves relative paths', () => {
  assert.equal(resolvePostCheckoutRedirect('/orders/42'), '/orders/42');
  assert.equal(resolvePostCheckoutRedirect(''), '/orders');
});
