'use strict';

/**
 * Typed-style HTTP client consuming OrderFlow API (`rachittiwari737-cyber/gng`).
 */

class OrderFlowClient {
  constructor({ baseUrl = 'http://localhost:4000', fetchImpl = globalThis.fetch, token = null } = {}) {
    this.baseUrl = String(baseUrl).replace(/\/+$/, '');
    this.fetchImpl = fetchImpl;
    this.token = token;
  }

  setToken(token) {
    this.token = token || null;
  }

  async _request(method, path, { body, headers = {}, query } = {}) {
    const url = new URL(this.baseUrl + path);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
      }
    }
    const reqHeaders = {
      accept: 'application/json',
      ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
      ...(this.token ? { authorization: `Bearer ${this.token}` } : {}),
      ...headers,
    };
    const res = await this.fetchImpl(url.toString(), {
      method,
      headers: reqHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `OrderFlow API error (${res.status})`);
      err.status = res.status;
      err.payload = data;
      throw err;
    }
    return data;
  }

  getHealth() {
    return this._request('GET', '/health');
  }

  async login(email, password) {
    const data = await this._request('POST', '/auth/login', {
      body: { email, password },
    });
    if (data.token) this.setToken(data.token);
    return data;
  }

  listProducts({ limit = 20, offset = 0 } = {}) {
    return this._request('GET', '/products', { query: { limit, offset } });
  }

  listOrders({ status, limit = 20, offset = 0 } = {}) {
    return this._request('GET', '/orders', { query: { status, limit, offset } });
  }

  createOrder({ items, couponCode = null, idempotencyKey = null }) {
    return this._request('POST', '/orders', {
      body: { items, couponCode },
      headers: idempotencyKey ? { 'idempotency-key': idempotencyKey } : {},
    });
  }

  cancelOrder(orderId, reason = 'user_cancelled') {
    return this._request('POST', `/orders/${encodeURIComponent(orderId)}/cancel`, {
      body: { reason },
    });
  }

  refundOrder(orderId, reason = 'customer_request') {
    return this._request('POST', `/orders/${encodeURIComponent(orderId)}/refund`, {
      body: { reason },
    });
  }

  subscribe(plan, providerRef) {
    return this._request('POST', '/billing/subscribe', {
      body: { plan, providerRef },
    });
  }

  getActiveSubscription(accountId) {
    return this._request('GET', `/billing/subscriptions/${encodeURIComponent(accountId)}/active`);
  }

  patchOrderRefund(orderId, reason) {
    return this._request('PATCH', `/orders/${encodeURIComponent(orderId)}/refund`, {
      body: { reason },
    });
  }

  subscribeTierV2(planTier, providerRef) {
    return this._request('POST', '/billing/subscribe', {
      body: { planTier, providerRef },
    });
  }
}

module.exports = { OrderFlowClient };
