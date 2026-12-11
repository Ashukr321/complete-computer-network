# HTTP Methods and Status Codes

> Application Layer (OSI Layer 7) · Topic 3

## Definition

**HTTP methods** (verbs) tell the server what action the client wants to perform on a resource identified by a URI. **Status codes** are 3-digit numbers in the response telling the client the outcome. Both are defined in **RFC 9110 (HTTP Semantics, 2022)**, which obsoletes RFC 7231; PATCH is defined in **RFC 5789**, and 429 in **RFC 6585**.

```http
POST /api/orders HTTP/1.1          <- method, target, version
Host: shop.example
Content-Type: application/json

{"sku": "A12", "qty": 2}

HTTP/1.1 201 Created               <- status line: version, status code, reason phrase
Location: /api/orders/981
```

## How it works

1. Client picks a method that matches intent (read, create, replace, modify, delete).
2. Server routes by method + path, performs the action.
3. Server returns a status code (class given by the first digit) plus headers/body.
4. Clients, caches, proxies and retry logic rely on method semantics (safe, idempotent, cacheable) to decide whether they may cache or automatically retry.

## Key concepts / types

### HTTP methods

| Method | Purpose | Request body | Safe | Idempotent | Cacheable |
|--------|---------|--------------|------|------------|-----------|
| GET | Retrieve a representation | No (no defined semantics) | Yes | Yes | Yes |
| HEAD | Same as GET but headers only | No | Yes | Yes | Yes |
| OPTIONS | Discover allowed methods / CORS preflight | Optional | Yes | Yes | No |
| TRACE | Echo the request back (loop-back diagnostics) | No | Yes | Yes | No |
| POST | Process data: create subordinate resource, trigger action | Yes | No | No | Only with explicit freshness info (rare) |
| PUT | Create or **replace** the resource at the URI with the payload | Yes | No | Yes | No |
| PATCH | **Partially modify** a resource | Yes | No | No (can be made idempotent) | No |
| DELETE | Remove the resource | Optional | No | Yes | No |
| CONNECT | Establish a tunnel (e.g. HTTPS through a proxy) | No | No | No | No |

- **Safe**: does not change server state (read-only). Logging/metrics side effects are fine.
- **Idempotent**: making the same request N times has the same effect on the server as once (response codes may differ, e.g. DELETE then 404). Idempotent requests can be safely retried after a network failure.
- **Cacheable**: response may be stored for reuse.
- TRACE is usually disabled (Cross-Site Tracing risk).

### PUT vs PATCH

| PUT | PATCH |
|-----|-------|
| Replaces the whole resource | Applies partial changes |
| Client sends full representation; missing fields are cleared/defaulted | Sends only the delta |
| Idempotent by definition | Not necessarily (`{"op":"increment"}` is not idempotent) |
| Can create at a client-chosen URI (`PUT /users/42`) | Usually requires an existing resource |
| Body: the representation | Body: patch document, e.g. `application/merge-patch+json` (RFC 7396) or `application/json-patch+json` (RFC 6902) |

### POST vs PUT

| POST | PUT |
|------|-----|
| Server decides the new resource URI (`POST /orders` -> `201` + `Location: /orders/981`) | Client specifies the URI (`PUT /orders/981`) |
| Not idempotent: retrying may create duplicates | Idempotent: retrying gives the same state |
| Also used for actions/commands (`POST /orders/981/cancel`) | Create-or-replace |

Make POST safe to retry with an **`Idempotency-Key`** header (pattern used by Stripe): the server stores the key and returns the original result on retries.

### Status code classes

| Class | Meaning |
|-------|---------|
| 1xx Informational | Request received, continue |
| 2xx Success | Request accepted and processed |
| 3xx Redirection | Further action needed (another URI, cached copy) |
| 4xx Client error | The request is wrong (client should fix it) |
| 5xx Server error | Server failed to fulfil a valid request |

### Important status codes

| Code | Name | When to use |
|------|------|-------------|
| 100 | Continue | Client sent `Expect: 100-continue`; server says "send the body" |
| 101 | Switching Protocols | Upgrade, e.g. to WebSocket (`Upgrade: websocket`) |
| 200 | OK | Generic success with body |
| 201 | Created | Resource created; include `Location` header |
| 202 | Accepted | Accepted for async processing, not done yet (return a job/status URL) |
| 204 | No Content | Success, no body (typical for DELETE, PUT) |
| 206 | Partial Content | Response to a `Range` request (video seeking, resumable downloads) |
| 301 | Moved Permanently | Permanent redirect; clients may change POST to GET |
| 302 | Found | Temporary redirect; clients historically change POST to GET |
| 303 | See Other | Redirect to a GET of another URI (Post/Redirect/Get pattern) |
| 304 | Not Modified | Conditional GET: cached copy still valid (`If-None-Match`/`If-Modified-Since`), no body |
| 307 | Temporary Redirect | Like 302 but method and body **must not** change |
| 308 | Permanent Redirect | Like 301 but method and body **must not** change |
| 400 | Bad Request | Malformed syntax, invalid JSON, bad parameters |
| 401 | Unauthorized | Not authenticated (missing/invalid credentials); send `WWW-Authenticate` |
| 403 | Forbidden | Authenticated but not allowed |
| 404 | Not Found | Resource does not exist (or hidden to avoid disclosure) |
| 405 | Method Not Allowed | Method not supported for this resource; must send `Allow` header |
| 409 | Conflict | State conflict: duplicate unique key, version conflict, edit conflict |
| 410 | Gone | Resource permanently removed (stronger than 404) |
| 415 | Unsupported Media Type | `Content-Type` of the body not supported |
| 422 | Unprocessable Content | Syntax OK but semantically invalid (validation errors) |
| 429 | Too Many Requests | Rate limited; include `Retry-After` |
| 500 | Internal Server Error | Unhandled server exception |
| 501 | Not Implemented | Server does not support the method/functionality at all |
| 502 | Bad Gateway | Proxy/gateway got an invalid response from upstream (upstream crashed, refused connection) |
| 503 | Service Unavailable | Temporarily overloaded or in maintenance; `Retry-After` optional |
| 504 | Gateway Timeout | Proxy/gateway did not get a response from upstream in time |

## Real-world example: REST API for orders

| Action | Request | Success response |
|--------|---------|------------------|
| List | `GET /orders?page=2` | `200 OK` |
| Read one | `GET /orders/981` | `200 OK` / `404` |
| Create | `POST /orders` | `201 Created` + `Location` |
| Replace | `PUT /orders/981` | `200 OK` or `204` |
| Update status | `PATCH /orders/981` `{"status":"shipped"}` | `200 OK` |
| Delete | `DELETE /orders/981` | `204 No Content` |
| Invalid body | `POST /orders` `{"qty":-1}` | `422` / `400` |
| Version conflict | `PUT` with stale `If-Match` ETag | `412 Precondition Failed` |

```js
// Express: correct codes
app.post('/orders', async (req, res) => {
  if (!req.is('application/json')) return res.sendStatus(415);
  const { error } = schema.validate(req.body);
  if (error) return res.status(422).json({ errors: error.details });
  const order = await Orders.create(req.body);
  res.status(201).location(`/orders/${order.id}`).json(order);
});
```

## Key points to remember

- Safe: GET, HEAD, OPTIONS, TRACE. Idempotent: safe ones + PUT, DELETE. POST and PATCH are not idempotent.
- Cacheable by default: GET, HEAD (POST only with explicit freshness).
- PUT replaces the whole resource at a known URI; PATCH modifies part; POST creates under a collection or runs an action.
- 401 = who are you? 403 = I know you, but no. 404 can hide existence.
- 301/302 may turn POST into GET; 307/308 preserve method and body.
- 304 has no body; validates caches via ETag/Last-Modified.
- 400 malformed vs 422 semantically invalid vs 409 state conflict.
- 502 bad upstream response, 503 server unavailable/overloaded, 504 upstream timeout.
- 429 + `Retry-After` for rate limiting; retry 5xx/429 with exponential backoff only for idempotent requests (or with idempotency keys).
- Reference: [MDN HTTP response status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status), [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110)

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
