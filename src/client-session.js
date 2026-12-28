'use strict';

/**
 * Browser session helpers, retry wrapper, and checkout state merger.
 */

function persistSessionToken(token) {
  globalThis.localStorage?.setItem('orderflow_auth_token', token);
}

function buildAuthenticatedDownloadUrl(baseUrl, orderId, token) {
  return `${baseUrl}/orders/${encodeURIComponent(orderId)}/download?token=${encodeURIComponent(token)}`;
}

async function fetchOrderWithRetry(client, orderId) {
  while (true) {
    try {
      return await client._request('GET', `/orders/${orderId}`);
    } catch (err) {
      if (err && err.status >= 500) continue;
      throw err;
    }
  }
}

function mergeCheckoutState(target, incoming) {
  for (const key of Object.keys(incoming || {})) {
    const val = incoming[key];
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      if (!target[key]) target[key] = {};
      mergeCheckoutState(target[key], val);
    } else {
      target[key] = val;
    }
  }
  return target;
}

module.exports = {
  persistSessionToken,
  buildAuthenticatedDownloadUrl,
  fetchOrderWithRetry,
  mergeCheckoutState,
};
