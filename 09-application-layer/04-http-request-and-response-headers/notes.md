# HTTP Request and Response Headers

> Application Layer (OSI Layer 7) · Topic 4

## Definition

An **HTTP message** is the unit of communication between an HTTP client and server. Every request and every response has the same overall shape: a **start line**, zero or more **header fields** (`Name: value`), an **empty line (CRLF)**, and an optional **body**. **Headers** are metadata about the message, the sender, the payload, caching, authentication and security policy. HTTP semantics are defined in **RFC 9110**, HTTP/1.1 message syntax in **RFC 9112**, HTTP/2 in **RFC 9113** and HTTP/3 in **RFC 9114**.

- Header names are **case-insensitive** (`Content-Type` == `content-type`). HTTP/2 and HTTP/3 require lowercase names on the wire.
- In HTTP/2 and HTTP/3 the start line is replaced by **pseudo-headers** (`:method`, `:path`, `:scheme`, `:authority`, `:status`) and headers are compressed (HPACK / QPACK).

## How it works

1. Client builds a **request line**: `METHOD request-target HTTP-version`.
2. Client adds **request headers** (Host is mandatory in HTTP/1.1).
3. A blank line (`\r\n`) marks the end of headers.
4. Optional body follows (length given by `Content-Length` or `Transfer-Encoding: chunked`).
5. Server parses it, processes it, and builds a **status line**: `HTTP-version status-code reason-phrase`.
6. Server adds **response headers**, a blank line, and the response body.

### Raw request example

```http
POST /api/login HTTP/1.1
Host: shop.example.com
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)
Accept: application/json
Accept-Encoding: gzip, deflate, br
Accept-Language: en-US,en;q=0.9
Content-Type: application/json
Content-Length: 41
Origin: https://shop.example.com
Referer: https://shop.example.com/login
Cookie: theme=dark
Connection: keep-alive

{"username":"asha","password":"secret12"}
```

### Raw response example

```http
HTTP/1.1 200 OK
Date: Fri, 11 Dec 2026 10:00:00 GMT
Server: nginx
Content-Type: application/json; charset=utf-8
Content-Length: 27
Content-Encoding: gzip
Cache-Control: no-store
Set-Cookie: sid=abc123; Path=/; Secure; HttpOnly; SameSite=Lax
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff

{"status":"ok","user":"asha"}
```

## Key concepts / types

### Header categories

| Category | Meaning | Examples |
|---|---|---|
| General headers (legacy term, RFC 2616) | Apply to the message as a whole, not the payload | `Date`, `Connection`, `Cache-Control`, `Via`, `Transfer-Encoding` |
| Request headers | Info about the request or client | `Host`, `User-Agent`, `Accept`, `Authorization`, `Cookie`, `Referer` |
| Response headers | Info about the response or server | `Server`, `Location`, `Set-Cookie`, `WWW-Authenticate`, `ETag` |
| Representation headers (RFC 9110 term) | Describe the representation of the resource | `Content-Type`, `Content-Encoding`, `Content-Language`, `Last-Modified`, `ETag` |
| Payload / content headers | Describe framing of the bytes | `Content-Length`, `Content-Range`, `Transfer-Encoding` |
| Entity headers (old RFC 2616 term) | Old name for representation + payload headers | `Content-Type`, `Content-Length`, `Expires` |

RFC 9110 dropped "entity" and "general" as formal terms, but interviewers still use them.

### Request headers

| Header | Purpose | Example |
|---|---|---|
| `Host` | Target host and port; required in HTTP/1.1 (enables virtual hosting) | `Host: api.example.com:8443` |
| `User-Agent` | Client software identity | `User-Agent: curl/8.5.0` |
| `Accept` | Media types the client accepts (content negotiation, q-values) | `Accept: text/html, application/json;q=0.9` |
| `Accept-Encoding` | Compression the client can decode | `Accept-Encoding: gzip, br` |
| `Accept-Language` | Preferred languages | `Accept-Language: en-IN, hi;q=0.8` |
| `Authorization` | Credentials | `Authorization: Bearer eyJhbGci...` or `Basic dXNlcjpwYXNz` |
| `Cookie` | Cookies previously set by the server | `Cookie: sid=abc123; theme=dark` |
| `Content-Type` | Media type of the request body | `Content-Type: multipart/form-data; boundary=xyz` |
| `Content-Length` | Body size in bytes | `Content-Length: 348` |
| `Referer` | URL of the page that linked here (misspelling is official) | `Referer: https://google.com/` |
| `Origin` | Scheme + host + port of the requesting page (CORS, CSRF checks) | `Origin: https://app.example.com` |
| `If-None-Match` | Conditional GET using ETag; server returns 304 if match | `If-None-Match: "v42"` |
| `If-Modified-Since` | Conditional GET using date | `If-Modified-Since: Tue, 01 Dec 2026 08:00:00 GMT` |
| `Connection` | Connection options (HTTP/1.1 only; forbidden in HTTP/2) | `Connection: keep-alive` / `close` |

### Response headers

| Header | Purpose | Example |
|---|---|---|
| `Content-Type` | Media type of the body | `Content-Type: text/html; charset=utf-8` |
| `Content-Length` | Body size in bytes | `Content-Length: 5120` |
| `Content-Encoding` | Compression applied | `Content-Encoding: br` |
| `Set-Cookie` | Store a cookie in the client | `Set-Cookie: sid=x; Secure; HttpOnly; SameSite=Strict` |
| `Cache-Control` | Caching rules | `Cache-Control: public, max-age=3600` / `no-store` |
| `ETag` | Version identifier of the resource (strong or `W/` weak) | `ETag: "33a64df5"` |
| `Last-Modified` | Last change date (for `If-Modified-Since`) | `Last-Modified: Mon, 07 Dec 2026 12:00:00 GMT` |
| `Location` | Redirect target (3xx) or created resource (201) | `Location: /orders/981` |
| `Server` | Server software (often hidden for security) | `Server: nginx` |
| `WWW-Authenticate` | Auth scheme required, sent with 401 | `WWW-Authenticate: Bearer realm="api"` |
| `Access-Control-Allow-Origin` | CORS: which origin may read the response | `Access-Control-Allow-Origin: https://app.example.com` |
| `Access-Control-Allow-Methods` / `-Headers` / `-Credentials` / `Max-Age` | CORS preflight answers | `Access-Control-Allow-Methods: GET, POST, PUT` |
| `Strict-Transport-Security` | HSTS: force HTTPS for future visits (RFC 6797) | `max-age=31536000; includeSubDomains; preload` |
| `Content-Security-Policy` | Restrict sources of scripts, styles etc. (mitigates XSS) | `default-src 'self'; script-src 'self' cdn.example.com` |
| `X-Content-Type-Options` | Disable MIME sniffing | `X-Content-Type-Options: nosniff` |

### Caching validation (ETag flow)

1. First response: `200 OK` + `ETag: "v42"` + `Cache-Control: no-cache` (store but revalidate).
2. Next request: `If-None-Match: "v42"`.
3. If unchanged: `304 Not Modified` with no body, client uses cached copy.

### CORS and preflight

Browsers enforce the **Same-Origin Policy**: JS on origin A cannot read responses from origin B unless B allows it with CORS headers (defined in the WHATWG Fetch standard).

- **Simple request**: `GET`/`HEAD`/`POST` with only safelisted headers and `Content-Type` of `text/plain`, `application/x-www-form-urlencoded` or `multipart/form-data` – sent directly with `Origin`.
- **Preflighted request**: anything else (e.g. `PUT`, `DELETE`, `Content-Type: application/json`, custom headers like `Authorization`). Browser first sends an `OPTIONS` request:

```http
OPTIONS /api/items HTTP/1.1
Origin: https://app.example.com
Access-Control-Request-Method: PUT
Access-Control-Request-Headers: content-type, authorization
```

```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods: GET, POST, PUT
Access-Control-Allow-Headers: content-type, authorization
Access-Control-Allow-Credentials: true
Access-Control-Max-Age: 600
```

- With credentials (`credentials: 'include'`) the server **must not** use `*` for `Allow-Origin`; it must echo the exact origin and set `Allow-Credentials: true`.
- CORS is enforced by the **browser**, not the server; curl/Postman ignore it.

## Real-world example

Opening `https://github.com`: the browser sends `Host`, `User-Agent`, `Accept`, `Accept-Encoding: gzip, br`, `Cookie`. GitHub replies with `Content-Encoding: gzip`, `Strict-Transport-Security`, a strict `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Set-Cookie` with `Secure; HttpOnly; SameSite=Lax`, and `ETag`s on static assets so repeat visits get `304`s. Check it yourself with `curl -I https://github.com` or the browser DevTools Network tab.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Extensible: new headers without changing the protocol | Text headers are verbose in HTTP/1.1 (fixed by HPACK/QPACK) |
| Enables caching, compression, negotiation, auth, security policy | Misconfigured headers cause security holes (wildcard CORS, missing HSTS) |
| Human-readable, easy to debug | Large cookies inflate every request |
| Security headers give defense-in-depth cheaply | `Server`/`X-Powered-By` can leak version info |

## Key points to remember

- Message = start line + headers + CRLF + optional body.
- `Host` is the only mandatory request header in HTTP/1.1.
- Header names are case-insensitive; HTTP/2 uses lowercase and pseudo-headers.
- `Content-Type` describes the body; `Accept` says what the client wants back.
- `ETag` + `If-None-Match` and `Last-Modified` + `If-Modified-Since` → `304 Not Modified`.
- `Cache-Control: no-cache` = store but revalidate; `no-store` = never store.
- Cookies: server sends `Set-Cookie`, client returns `Cookie`. Use `Secure; HttpOnly; SameSite`.
- 401 + `WWW-Authenticate`; client retries with `Authorization`.
- 3xx/201 + `Location`.
- CORS preflight = `OPTIONS` with `Access-Control-Request-*`; answered with `Access-Control-Allow-*`.
- Security headers: HSTS, CSP, `X-Content-Type-Options: nosniff`, plus `X-Frame-Options`/CSP `frame-ancestors`.
- References: [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110), [MDN HTTP headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers), [MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
