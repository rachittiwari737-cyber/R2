'use strict';

/**
 * Consumer BFF route registrations using `router.<method>('/path', ...)`
 * so PRIX Phase 4 contract analysis automatically pairs these against `gng/src/routes/api.js`.
 *
 * Includes two deliberate cross-repo contract mismatches for testing `!prix contracts`:
 *   1. `DELETE /orders/:id` (producer exposes `POST /orders/:id/cancel`)
 *   2. `GET /billing/invoices` (missing endpoint on producer `gng`)
 */

function createConsumerRouter(client) {
  const routes = [];
  const register = (method, path, handler) => {
    routes.push({ method: method.toUpperCase(), path, handler });
  };

  const router = {
    routes,
    get: (path, handler) => register('GET', path, handler),
    post: (path, handler) => register('POST', path, handler),
    delete: (path, handler) => register('DELETE', path, handler),
  };

  // Matched producer routes
  router.get('/health', () => client.getHealth());
  router.post('/auth/login', ({ body }) => client.login(body.email, body.password));
  router.get('/products', ({ query }) => client.listProducts(query));
  router.get('/orders', ({ query }) => client.listOrders(query));
  router.post('/orders', ({ body, headers }) =>
    client.createOrder({
      items: body.items,
      couponCode: body.couponCode,
      idempotencyKey: headers && headers['idempotency-key'],
    }),
  );
  router.post('/orders/:id/cancel', ({ params, body }) => client.cancelOrder(params.id, body && body.reason));
  router.post('/billing/subscribe', ({ body }) => client.subscribe(body.plan, body.providerRef));

  // Matched producer routes (updated for notes & exports)
  router.post('/orders/:id/notes', ({ params, body }) => client.addOrderNote(params.id, body && body.note));
  router.get('/orders/export', ({ query }) => client.exportOrdersCsv(query));

  // Intentional breaking contract mismatches against `gng`
  router.delete('/orders/:id', ({ params }) => client.cancelOrder(params.id, 'deleted_from_ui'));
  router.get('/billing/invoices', ({ query }) => client.listInvoices(query));
  router.post('/orders/:id/notes/pin', ({ params }) =>
    client._request('POST', `/orders/${encodeURIComponent(params.id)}/notes/pin`),
  );

  return router;
}

module.exports = { createConsumerRouter };
