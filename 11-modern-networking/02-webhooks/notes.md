# Webhooks

> Modern Networking & Web Infrastructure · Topic 2

## Definition

A **webhook** is an **HTTP callback**: when an event happens in a provider's system (payment succeeded, code pushed, order shipped), the provider sends an **HTTP POST request** with an event payload to a URL that the consumer registered in advance. It is "reverse API" / push-based integration between servers: instead of you calling the API repeatedly to ask "anything new?", the provider calls you.

## How it works

1. **Register** - consumer creates an HTTPS endpoint (e.g. `https://api.myshop.com/webhooks/stripe`) and registers it with the provider, choosing event types (`payment_intent.succeeded`). Provider issues a **signing secret**.
2. **Event occurs** - something changes in the provider's system.
3. **Deliver** - provider sends `POST` with a JSON payload, event ID, timestamp and a **signature header** (HMAC of the body).
4. **Verify** - consumer verifies the signature using the raw body and secret, checks the timestamp (replay protection).
5. **Acknowledge fast** - consumer returns `2xx` quickly (within a few seconds), ideally after enqueueing the event for async processing.
6. **Retry** - on non-2xx or timeout, provider retries with exponential backoff (Stripe: up to 3 days; GitHub: no automatic retry, manual redelivery).
7. **Process idempotently** - consumer deduplicates by event ID, because the same event may be delivered more than once.

## Key concepts / types

### Webhook vs polling vs WebSockets

| Aspect | Polling | Webhooks | WebSockets / SSE |
|--------|---------|----------|------------------|
| Direction | Client pulls repeatedly | Server pushes HTTP POST to a server endpoint | Persistent bidirectional (WS) or server-to-client (SSE) connection |
| Latency | Up to poll interval | Near real-time | Real-time |
| Efficiency | Wasteful (most polls return nothing) | Efficient, only on events | Efficient, but holds connections open |
| Receiver needs | Nothing public | Public HTTPS endpoint | Client keeps connection |
| Typical parties | Any client | Server-to-server (SaaS integrations) | Browser/mobile to server (chat, live dashboards) |
| Reliability | Simple, client controls | Needs retries, idempotency, verification | Needs reconnect logic |

Long polling is a middle ground: the server holds the request until data is available.

### Payload signing (HMAC)

The provider computes `HMAC-SHA256(secret, timestamp + "." + rawBody)` and sends it in a header. The receiver recomputes and compares in **constant time**. This proves the request came from the provider (authenticity) and the body was not modified (integrity).

| Provider | Signature header | Scheme |
|----------|------------------|--------|
| GitHub | `X-Hub-Signature-256: sha256=<hex>` | HMAC-SHA256 of raw body; also `X-GitHub-Event`, `X-GitHub-Delivery` (GUID) |
| Stripe | `Stripe-Signature: t=<ts>,v1=<hex>` | HMAC-SHA256 of `t + "." + body`; default tolerance 5 minutes |
| Shopify | `X-Shopify-Hmac-Sha256` | Base64 HMAC-SHA256 of body |

### Node.js verification example (Express)

```js
const express = require('express');
const crypto = require('crypto');
const app = express();
const SECRET = process.env.WEBHOOK_SECRET;
const TOLERANCE_SEC = 300;

// IMPORTANT: use the raw body - re-serialized JSON will not match the signature
app.post('/webhooks/provider', express.raw({ type: 'application/json' }), async (req, res) => {
  const header = req.get('X-Signature') || '';            // format: t=1700000000,v1=abcdef...
  const parts = Object.fromEntries(header.split(',').map(p => p.split('=')));
  const ts = Number(parts.t);
  if (!ts || Math.abs(Date.now() / 1000 - ts) > TOLERANCE_SEC)
    return res.status(400).send('Stale or missing timestamp');   // replay protection

  const expected = crypto.createHmac('sha256', SECRET)
    .update(`${ts}.${req.body.toString('utf8')}`)
    .digest('hex');
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(parts.v1 || '', 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b))
    return res.status(401).send('Invalid signature');

  const event = JSON.parse(req.body);
  // Idempotency: insert event.id into a table with a UNIQUE constraint; skip if it exists
  const isNew = await db.processedEvents.insertIfAbsent(event.id);
  if (isNew) await queue.publish('webhook-events', event);   // process asynchronously
  res.sendStatus(200);                                          // ack fast
});
```

### Retries and idempotency

- Delivery is **at-least-once**: retries after timeouts mean duplicates are normal.
- Store processed **event IDs** (unique constraint) and make handlers idempotent (upserts, state checks).
- Respond `2xx` only after durably enqueueing; return `5xx` to request a retry; `4xx` for permanently bad requests (some providers still retry).
- Providers back off exponentially and may **disable** endpoints that fail repeatedly.
- Have a **reconciliation** job that polls the provider's API to catch missed events.

### Ordering

Webhooks are **not guaranteed to arrive in order** (parallel delivery, retries). Handle it by:
- Using timestamps / version numbers in the payload and ignoring older updates.
- Treating the webhook as a notification and **fetching the current state** from the API.
- Designing state machines that tolerate out-of-order transitions.

### Security checklist

| Control | Why |
|---------|-----|
| HTTPS only | Confidentiality and integrity in transit |
| Verify HMAC signature on the raw body | Authenticity; reject forged requests |
| Timestamp tolerance (e.g. 5 min) + event ID dedupe | Replay protection |
| Constant-time comparison | Avoid timing attacks |
| IP allowlist (when provider publishes ranges, e.g. GitHub `/meta` API) | Defense in depth |
| Secret rotation (support two secrets during rollover) | Limit damage of leaked secrets |
| Do not trust payload blindly - re-fetch critical objects via API | Defense against forged or stale data |
| Rate limiting, payload size limits | DoS protection |
| Provider side: block internal IPs for user-supplied URLs | Prevent **SSRF** |

## Real-world example

- **Stripe**: after checkout, Stripe sends `checkout.session.completed` / `payment_intent.succeeded` to your endpoint. You verify `Stripe-Signature` with `stripe.webhooks.constructEvent(rawBody, sig, secret)`, mark the order paid, and send a confirmation email. Stripe retries failed deliveries with exponential backoff for up to 3 days in live mode.
- **GitHub**: a `push` event triggers your CI server (Jenkins, Netlify, Vercel) to build and deploy. You verify `X-Hub-Signature-256` and use `X-GitHub-Delivery` as the dedupe key.
- Slack incoming webhooks, Twilio SMS status callbacks, Shopify order events.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Real-time, event-driven | Receiver needs a public, highly available endpoint |
| Far fewer requests than polling | At-least-once, unordered delivery to handle |
| Simple: just HTTP + JSON | Security burden: signatures, replay, SSRF on provider side |
| Decouples systems | Harder to test locally (use tunnels, provider CLIs like `stripe listen`) |
| | Missed events if endpoint is down too long; need reconciliation |

## Key points to remember

- Webhook = provider POSTs event to your registered URL when something happens.
- Verify HMAC signature over the **raw body** with constant-time comparison.
- Check timestamp tolerance and dedupe event IDs to stop replays.
- Respond 2xx fast; process asynchronously via a queue.
- At-least-once + no ordering guarantee -> idempotent handlers, version checks.
- HTTPS, secret rotation, optional IP allowlist; providers must guard against SSRF.
- Polling = pull, webhooks = server push over HTTP, WebSockets = persistent connection.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
