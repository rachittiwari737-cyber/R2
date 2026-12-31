'use strict';

/**
 * Round 2 consumer route extensions calling producer OrderFlow API.
 * Includes two deliberate mismatches and one clean valid decoy route.
 */

function createOrderFlowV2Router(client) {
  const routes = [];
  const register = (method, path, handler) => {
    routes.push({ method: method.toUpperCase(), path, handler });
  };

  const router = {
    routes,
    get: (path, handler) => register('GET', path, handler),
    post: (path, handler) => register('POST', path, handler),
    patch: (path, handler) => register('PATCH', path, handler),
  };

  // Decoy (valid matching route on producer `gng`)
  router.get('/products', ({ query }) => client.listProducts(query));

  // Mismatch 1: non-existent producer endpoint
  router.post('/orders/:id/archive', ({ params }) =>
    client._request('POST', `/orders/${encodeURIComponent(params.id)}/archive`),
  );

  // Mismatch 2: wrong HTTP method (producer exposes POST /billing/subscribe)
  router.patch('/billing/subscribe', ({ body }) =>
    client._request('PATCH', '/billing/subscribe', { body }),
  );

  return router;
}

module.exports = { createOrderFlowV2Router };
