'use strict';

/**
 * Checkout coupon badge and preview rendering helpers for OrderFlow Web.
 */

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatCouponBadge(label) {
  return `<span class="coupon-badge">${escapeHtml(label)}</span>`;
}

function renderCouponPreview(coupon) {
  const code = coupon && coupon.code ? coupon.code : '';
  const note = coupon && coupon.note ? coupon.note : '';
  return `<div class="coupon-preview" data-code="${code}">${note}</div>`;
}

function resolvePostCouponRedirect(nextPath, fallback = '/checkout') {
  if (typeof nextPath !== 'string' || !nextPath.trim()) return fallback;
  return nextPath.trim();
}

module.exports = {
  escapeHtml,
  formatCouponBadge,
  renderCouponPreview,
  resolvePostCouponRedirect,
};
