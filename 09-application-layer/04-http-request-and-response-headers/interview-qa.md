# HTTP Request and Response Headers — Interview Questions & Answers

## Basic

### Q1. What is the structure of an HTTP request and response?
- **Request**: request line (`GET /path HTTP/1.1`), headers, empty line (CRLF), optional body.
- **Response**: status line (`HTTP/1.1 200 OK`), headers, empty line, optional body.
- In HTTP/2 and HTTP/3 the start line becomes pseudo-headers (`:method`, `:path`, `:status`) and headers are binary-compressed.

### Q2. Which request header is mandatory in HTTP/1.1 and why?
`Host`. Many websites share one IP address (virtual hosting); the server uses `Host` to pick the correct site. A HTTP/1.1 request without it should get `400 Bad Request`. In HTTP/2 the `:authority` pseudo-header plays this role.

### Q3. Difference between `Content-Type` and `Accept`?
- `Content-Type`: media type of the body **being sent** in this message (request or response).
- `Accept`: media types the client **wants to receive** in the response.
- If the server cannot satisfy `Accept` it may return `406 Not Acceptable`; an unsupported request `Content-Type` gives `415 Unsupported Media Type`.

### Q4. How do cookies work with headers?
Server sends `Set-Cookie: sid=abc; Path=/; Secure; HttpOnly; SameSite=Lax`. The browser stores it and sends `Cookie: sid=abc` on later matching requests. `Secure` = HTTPS only, `HttpOnly` = not readable by JS (limits XSS theft), `SameSite` = limits cross-site sending (CSRF defense).

### Q5. What is the `Location` header used for?
With 3xx redirects (`301`, `302`, `303`, `307`, `308`) it gives the URL the client should go to. With `201 Created` it gives the URL of the newly created resource.

## Intermediate

### Q6. Explain ETag and conditional requests.
`ETag` is an opaque version id for a resource. The client caches it and later sends `If-None-Match: "<etag>"`. If unchanged the server replies `304 Not Modified` without a body. `Last-Modified`/`If-Modified-Since` is the date-based equivalent with 1-second granularity. For updates, `If-Match` prevents lost updates (`412 Precondition Failed`).

### Q7. `Cache-Control: no-cache` vs `no-store` vs `max-age`?
| Directive | Meaning |
|---|---|
| `max-age=N` | Fresh for N seconds, use without asking server |
| `no-cache` | May store, but must revalidate before each use |
| `no-store` | Must not store at all (sensitive data) |
| `private` / `public` | Only browser cache / shared caches (CDN) allowed too |

### Q8. What is a CORS preflight request and when is it sent?
An `OPTIONS` request the browser sends before a non-simple cross-origin request (methods like `PUT`/`DELETE`, `Content-Type: application/json`, or custom headers like `Authorization`). It carries `Origin`, `Access-Control-Request-Method` and `Access-Control-Request-Headers`. The server answers with `Access-Control-Allow-Origin/Methods/Headers` and optional `Max-Age` to cache the result.

### Q9. Name important security response headers and what each prevents.
| Header | Protects against |
|---|---|
| `Strict-Transport-Security` | SSL stripping / downgrade to HTTP |
| `Content-Security-Policy` | XSS, data injection, clickjacking (`frame-ancestors`) |
| `X-Content-Type-Options: nosniff` | MIME-sniffing attacks |
| `X-Frame-Options: DENY` | Clickjacking (legacy) |
| `Set-Cookie ... HttpOnly; Secure; SameSite` | Cookie theft, CSRF |

### Q10. What is the difference between `Origin` and `Referer`?
`Origin` contains only scheme, host and port (`https://app.example.com`) and is sent on CORS and POST requests; it is used for CORS and CSRF checks. `Referer` contains the full URL of the previous page (may include path/query), is controlled by `Referrer-Policy`, and is used for analytics and logging. `Origin` leaks less information.

## Advanced

### Q11. Your frontend gets "CORS error" calling your API with `fetch(..., {credentials: 'include'})`. The server sends `Access-Control-Allow-Origin: *`. What's wrong?
With credentials, the wildcard `*` is not allowed. The server must echo the exact origin (`Access-Control-Allow-Origin: https://app.example.com`), send `Access-Control-Allow-Credentials: true`, add `Vary: Origin` so caches do not mix responses, and also answer the `OPTIONS` preflight correctly (allow the method and headers). Never blindly reflect any `Origin` with credentials; use an allowlist.

### Q12. A user reports stale JS after deployment. How do you design caching headers?
- Fingerprint static assets (`app.3f9a1c.js`) and serve them with `Cache-Control: public, max-age=31536000, immutable`.
- Serve HTML with `Cache-Control: no-cache` plus an `ETag`, so the browser always revalidates and picks up new asset names.
- Purge the CDN for HTML on deploy.

### Q13. How do `Content-Length` and `Transfer-Encoding: chunked` relate, and what is request smuggling?
`Content-Length` gives a fixed body size; `chunked` sends the body in size-prefixed chunks ending with a zero chunk, used when size is unknown. If both are present, RFC 9112 says `Transfer-Encoding` wins. **HTTP request smuggling** happens when a front-end proxy and back-end server disagree on which one to use (CL.TE / TE.CL), letting an attacker hide a second request. Fix: reject ambiguous requests, normalize at the proxy, use HTTP/2 end-to-end.

### Q14. How does content negotiation and compression work end to end?
Client sends `Accept-Encoding: gzip, br`. Server picks `br`, compresses, and replies with `Content-Encoding: br` and `Vary: Accept-Encoding` so caches store separate variants. `Content-Length` refers to compressed bytes. Same principle for `Accept-Language` → `Content-Language`. Do not compress secrets alongside attacker-controlled data over TLS (BREACH attack).

### Q15. How would you debug headers in production?
- `curl -v https://site` or `curl -I` for headers only; `-H "Origin: ..." -X OPTIONS` to simulate preflight.
- Browser DevTools → Network → Headers tab (check request/response, preflight entries).
- Check what proxies/CDN add or strip (`Via`, `X-Cache`, `Age`).
- Use online scanners or `securityheaders`-style checks for HSTS/CSP coverage.
