'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { formatCouponBadge } = require('../src/views/coupon-banner');

test('formatCouponBadge escapes HTML characters in badge label', () => {
  assert.equal(
    formatCouponBadge('<b>SAVE20</b>'),
    '<span class="coupon-badge">&lt;b&gt;SAVE20&lt;/b&gt;</span>',
  );
});
