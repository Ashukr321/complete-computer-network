# Webhooks — Diagrams

## 1. Registration and delivery flow

```mermaid
sequenceDiagram
    participant C as Consumer app
    participant P as Provider (e.g. Stripe)
    participant Q as Consumer queue and worker
    C->>P: Register endpoint api.myshop.com/webhooks with event types
    P-->>C: Signing secret whsec_xxx
    Note over P: Later - payment succeeds
    P->>C: POST /webhooks with JSON event and signature header
    C->>C: Verify HMAC on raw body and timestamp
    C->>C: Dedupe by event id
    C->>Q: Enqueue event
    C-->>P: 200 OK (fast ack)
    Q->>Q: Process - mark order paid, send email
```

Verify, dedupe, enqueue, acknowledge - heavy work happens asynchronously.

## 2. Retry with exponential backoff

```mermaid
sequenceDiagram
    participant P as Provider
    participant C as Consumer endpoint
    P->>C: POST event evt_123 (attempt 1)
    C-->>P: 503 Service Unavailable
    Note over P: Wait 1 min
    P->>C: POST event evt_123 (attempt 2)
    Note over C: Timeout - no response
    Note over P: Wait 5 min, then longer
    P->>C: POST event evt_123 (attempt 3)
    C-->>P: 200 OK
    Note over C: Duplicate attempts possible - dedupe on evt_123
```

Failures trigger retries with growing delays, so consumers must be idempotent.

## 3. Polling vs webhooks

```mermaid
flowchart LR
    subgraph Polling
        A1["Client"] -->|"GET /orders?since=t every 30s"| B1["API"]
        B1 -->|"mostly empty responses"| A1
    end
    subgraph Webhook
        B2["Provider"] -->|"POST only when event happens"| A2["Consumer endpoint"]
        A2 -->|"200 OK"| B2
    end
```

Webhooks remove empty polling requests and deliver events immediately.

```text
Example webhook request:

POST /webhooks/stripe HTTP/1.1
Host: api.myshop.com
Content-Type: application/json
Stripe-Signature: t=1700000000,v1=5257a869e7ecebeda32affa62cdca3fa51cad7e77a0e56ff536d0ce8e108d8bd

{"id":"evt_123","type":"payment_intent.succeeded","created":1700000000,
 "data":{"object":{"id":"pi_456","amount":2000,"currency":"usd"}}}

signature = hex( HMAC_SHA256( secret, "1700000000" + "." + raw_body ) )
```
