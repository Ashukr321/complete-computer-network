# HTTP Methods and Status Codes — Interview Questions & Answers

## Basic

### Q1. List the main HTTP methods and their purpose.
GET (read), HEAD (headers only), POST (create/process), PUT (create or replace at URI), PATCH (partial update), DELETE (remove), OPTIONS (capabilities/CORS preflight), TRACE (echo for diagnostics), CONNECT (tunnel through proxy).

### Q2. What do safe and idempotent mean?
Safe: no change to server state (GET, HEAD, OPTIONS, TRACE). Idempotent: repeating the request has the same effect as doing it once (all safe methods + PUT and DELETE). POST and PATCH are neither by default.

### Q3. Explain the status code classes.
1xx informational, 2xx success, 3xx redirection, 4xx client error, 5xx server error.

### Q4. Difference between 401 and 403?
401: not authenticated - missing/invalid credentials; client should authenticate (server sends `WWW-Authenticate`). 403: authenticated (or not needed) but lacks permission; re-authenticating will not help.

### Q5. When do you return 201 vs 200 vs 204?
201 when a new resource was created (with `Location`). 200 for success with a body. 204 for success with no body (DELETE, PUT/PATCH where nothing is returned).

## Intermediate

### Q6. PUT vs PATCH?
PUT sends the full representation and replaces the resource (idempotent). PATCH sends only changes (merge-patch or JSON Patch) and is not guaranteed idempotent. Sending `PUT /users/1 {"name":"A"}` may wipe other fields; `PATCH` would only change `name`.

### Q7. POST vs PUT for creating resources?
POST to a collection (`POST /users`) - server assigns ID, not idempotent (retry may duplicate). PUT to a specific URI (`PUT /users/alice`) - client chooses ID, idempotent. Use `Idempotency-Key` headers to make POST retries safe.

### Q8. 301 vs 302 vs 307 vs 308?
| | Permanent | Temporary |
|-|-----------|-----------|
| Method may change to GET | 301 | 302 |
| Method and body preserved | 308 | 307 |
303 explicitly says "go GET this other URI" (Post/Redirect/Get). Permanent redirects are cached by browsers/search engines.

### Q9. 400 vs 422 vs 409?
400: request is malformed (bad JSON, missing required query param format). 422: well-formed but semantically invalid (email field not an email, qty negative). 409: valid request conflicts with current resource state (duplicate username, version mismatch, edit conflict).

### Q10. Can GET have a body? Why is it discouraged?
Syntactically allowed, but RFC 9110 says it has no defined semantics; many proxies, caches and libraries drop or reject it. Use query parameters, or POST for complex searches (or the proposed QUERY method).

## Advanced

### Q11. A client gets 502 sometimes and 504 other times behind Nginx. What do they mean and how do you debug?
502: Nginx received an invalid response or connection refused/reset from the upstream (app crashed, wrong port, upstream closed keep-alive connection, header too large). 504: upstream did not respond within `proxy_read_timeout` (slow DB query, deadlock). Check Nginx error log, upstream health/logs, timeouts on each layer (LB > Nginx > app), and keep-alive timeout mismatches (upstream should keep connections open longer than the proxy).

### Q12. Design retry logic for an HTTP client.
- Retry only idempotent methods (GET, PUT, DELETE) or POST with an `Idempotency-Key`.
- Retry on network errors, 429, 502, 503, 504 - not on 4xx like 400/401/403/404/422.
- Exponential backoff with jitter, cap attempts, honor `Retry-After`.
- Add a circuit breaker so retries do not amplify an outage.

### Q13. How would you implement optimistic concurrency control in a REST API?
Return `ETag` with the resource. Client sends `If-Match: "etag"` on PUT/PATCH. If the stored version differs, return `412 Precondition Failed` (some APIs use 409). Client refetches and merges. If the API requires preconditions and the client sends none, return `428 Precondition Required`.

### Q14. Long-running operation (video transcoding) - which status codes and flow?
`POST /transcodes` -> `202 Accepted` with `Location: /transcodes/77` (status resource). Client polls `GET /transcodes/77` -> `200 {"status":"running"}`; when done returns result link (or `303 See Other` to the output). Alternatively notify via webhook. Avoid holding the HTTP request open beyond proxy timeouts (would cause 504).

### Q15. Should you return 404 or 403 when a user requests another tenant's resource?
Often **404**: returning 403 confirms the resource exists (information disclosure / ID enumeration). Use 403 when the existence is not sensitive and the user needs to know it is a permissions issue (e.g. needs to request access). Be consistent and log the attempt.
