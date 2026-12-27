# OrderFlow Web Consumer (`R2`)

Consumer BFF and API client paired with **`rachittiwari737-cyber/gng`** (OrderFlow API producer) for testing PRIX AI Phase 4 Connected Applications:

- `!prix impact --cross-repo`
- `!prix contracts`
- Workspace producer → consumer dependency graphs

## Consumed Producer Routes (`gng/src/routes/api.js`)

| Consumer Helper | Method & Route |
| --- | --- |
| `getHealth()` | `GET /health` |
| `login(email, password)` | `POST /auth/login` |
| `listProducts({ limit, offset })` | `GET /products` |
| `listOrders({ status, limit, offset })` | `GET /orders` |
| `createOrder({ items, couponCode, idempotencyKey })` | `POST /orders` |
| `cancelOrder(orderId, reason)` | `POST /orders/:id/cancel` |
| `refundOrder(orderId, reason)` | `POST /orders/:id/refund` |
| `subscribe(plan, providerRef)` | `POST /billing/subscribe` |

## Tests

```bash
npm test
```
