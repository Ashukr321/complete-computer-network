# Webhooks — Interview Questions & Answers

## Basic

### Q1. What is a webhook?
An HTTP callback: a provider sends an HTTP POST with event data to a URL you registered whenever a specific event occurs (e.g. payment succeeded, code pushed).

### Q2. Webhooks vs polling?
Polling: the client repeatedly asks the API for changes - simple but wasteful and delayed. Webhooks: the provider pushes events as they happen - efficient and near real-time, but the receiver needs a public endpoint and must handle retries, duplicates and verification.

### Q3. Webhooks vs WebSockets?
Webhooks are one-off HTTP requests between servers per event; no persistent connection. WebSockets keep a persistent, bidirectional connection, usually between a browser/app and a server, for real-time UI updates.

### Q4. What HTTP method and response do webhooks use?
Almost always `POST` with a JSON body. The receiver should respond with a `2xx` status quickly; anything else (or a timeout) is treated as failure and retried.

### Q5. Name some real webhook examples.
Stripe payment events, GitHub push/pull_request events to CI/CD, Shopify order events, Twilio message status callbacks, Slack incoming webhooks.

## Intermediate

### Q6. How do you verify a webhook is genuine?
Compute `HMAC-SHA256(secret, rawBody)` (often with a timestamp prefix) and compare it to the signature header using a constant-time comparison. Use the raw request body, not re-serialized JSON. Optionally also check source IP ranges.

### Q7. How do you prevent replay attacks?
Include a timestamp in the signed content (Stripe `t=`), reject requests older than a tolerance window (e.g. 5 minutes), and store processed event IDs to reject duplicates within the window.

### Q8. Why must webhook handlers be idempotent?
Delivery is at-least-once: network timeouts and retries cause duplicate deliveries. Without idempotency you might ship an order twice or credit an account twice. Dedupe on the event ID (unique DB constraint) and use state transitions that ignore repeats.

### Q9. Why should the endpoint respond quickly and process asynchronously?
Providers have short timeouts (often 5-30 seconds). Slow processing causes timeouts, retries and duplicates, and may get the endpoint disabled. Verify, persist/enqueue, return 200, then process with a worker.

### Q10. Webhooks can arrive out of order. How do you handle it?
Compare event timestamps or object versions and ignore stale updates; or treat the webhook as a trigger and fetch the latest state of the object from the provider's API; design state machines that tolerate out-of-order events (e.g. `refunded` before `succeeded`).

## Advanced

### Q11. Design a reliable webhook receiver for payment events.
- HTTPS endpoint behind a load balancer, raw body capture, signature + timestamp verification.
- Insert event ID into `processed_events` (unique); if new, publish to a durable queue (SQS/Kafka) and return 200.
- Workers process idempotently in a DB transaction, retry with backoff, dead-letter queue for poison messages.
- Re-fetch the payment object from the provider API before fulfilling.
- Nightly reconciliation against the provider's list API; alerting on signature failures and DLQ depth.

### Q12. Design the sending side: you are building webhooks for your SaaS.
- Event table + outbox pattern so events are not lost when the DB commit and send diverge.
- Delivery workers POST with HMAC signature, timestamp, event ID, per-endpoint secret.
- Exponential backoff with jitter for up to N days, then disable endpoint and notify the customer.
- Timeouts, per-endpoint concurrency limits, delivery logs and manual redelivery UI.
- **SSRF protection**: resolve the URL and block private/link-local/metadata IPs (10.0.0.0/8, 169.254.169.254, etc.), use an egress proxy, HTTPS only.

### Q13. The signature check always fails in your Express app even with the right secret. Why?
Likely `express.json()` parsed and re-serialized the body, changing whitespace/key order, so the HMAC does not match. Use `express.raw({ type: 'application/json' })` for that route (or capture `req.rawBody` via the `verify` option). Also check the encoding (hex vs base64), the signed-content format (timestamp prefix), and that you use the right per-endpoint secret (test vs live).

### Q14. How do you test webhooks locally?
Expose localhost via a tunnel (ngrok, Cloudflare Tunnel) or use provider CLIs (`stripe listen --forward-to localhost:3000/webhooks`, `stripe trigger payment_intent.succeeded`), replay recorded payloads, and write unit tests that sign fixture payloads with a test secret.

### Q15. Your endpoint was down for 6 hours. What happens and how do you recover?
Providers retry with backoff - some events arrive late, possibly out of order and duplicated; if the downtime exceeds the retry window or the endpoint was auto-disabled, events are lost. Recovery: re-enable the endpoint, use the provider's event list API or dashboard redelivery to replay missed events since the outage, rely on idempotent processing, and run reconciliation to verify state.
