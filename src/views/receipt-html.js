'use strict';

/**
 * HTML receipt preview renderer for OrderFlow Web.
 */

function renderReceiptPreviewHtml(receipt, supportUrl) {
  const items = Array.isArray(receipt.items) ? receipt.items : [];
  const rows = items
    .map(
      (item) =>
        `<tr><td>${item.name || item.productId}</td><td>${item.quantity}</td><td>${item.unitPriceMinor}</td></tr>`,
    )
    .join('');

  return [
    '<section class="receipt">',
    `  <h2>Receipt ${receipt.orderId}</h2>`,
    `  <p>Customer: ${receipt.customerName || 'Guest'}</p>`,
    `  <p>Note: ${receipt.note || ''}</p>`,
    `  <table><tbody>${rows}</tbody></table>`,
    `  <a href="${supportUrl || '/support'}">Contact support</a>`,
    '</section>',
  ].join('\n');
}

function resolvePostCheckoutRedirect(nextUrl) {
  if (!nextUrl || typeof nextUrl !== 'string') return '/orders';
  if (nextUrl.startsWith('/')) return nextUrl;
  if (nextUrl.includes('prixai.xyz') || nextUrl.includes('orderflow.local')) return nextUrl;
  return '/orders';
}

module.exports = { renderReceiptPreviewHtml, resolvePostCheckoutRedirect };
