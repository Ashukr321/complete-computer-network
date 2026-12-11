# HTTP vs HTTPS

> Application Layer (OSI Layer 7) · Topic 2

## Definition

- **HTTP (HyperText Transfer Protocol)** — application-layer, request/response protocol for transferring web resources. Default port **80**. Semantics defined in RFC 9110; HTTP/1.1 messaging in RFC 9112.
- **HTTPS (HTTP Secure)** — HTTP carried over **TLS** (Transport Layer Security), giving encryption, integrity and server authentication. Default port **443**. TLS 1.3 is RFC 8446.

HTTPS is not a different protocol from HTTP; it is the same HTTP messages inside an encrypted TLS channel.

## How it works

### HTTP request/response
1. Client resolves the host via DNS and opens a TCP connection (3-way handshake) to port 80.
2. Client sends a request: method, path, version, headers, optional body.
3. Server returns a status line, headers and body.
4. Connection is kept alive (HTTP/1.1 default) or closed.

```
GET /index.html HTTP/1.1
Host: example.com
User-Agent: curl/8.0
Accept: text/html

HTTP/1.1 200 OK
Content-Type: text/html; charset=UTF-8
Content-Length: 1256
```

### Statelessness
Each request is independent; the server does not remember previous requests. State is added with **cookies** (`Set-Cookie` / `Cookie` headers), sessions stored server-side, or tokens (e.g., JWT in `Authorization: Bearer ...`).

### HTTPS (TLS 1.3 handshake summary)
1. TCP handshake to port 443.
2. **ClientHello**: supported TLS versions, cipher suites, random, key share (ECDHE), SNI (server name).
3. **ServerHello**: chosen cipher suite and its key share; both sides derive session keys (ECDHE).
4. Server sends (encrypted) **Certificate**, **CertificateVerify** (signature proving it owns the private key) and **Finished**.
5. Client validates the certificate chain against trusted CAs, hostname match, validity dates; sends **Finished**.
6. Application data (HTTP) flows encrypted with symmetric keys (e.g., AES-GCM, ChaCha20-Poly1305).

TLS 1.3 needs **1 RTT** (0-RTT on resumption); TLS 1.2 needs **2 RTTs**.

### Certificates
- X.509 digital certificate binds a domain name to a public key, signed by a **Certificate Authority (CA)**.
- Chain of trust: leaf (server) cert → intermediate CA → root CA (pre-installed in OS/browser trust store).
- Types by validation: DV (domain), OV (organisation), EV (extended). Free DV via Let's Encrypt (ACME).
- Asymmetric crypto (RSA/ECDSA, ECDHE) is used for authentication and key exchange; symmetric crypto for bulk data.

## Key concepts / types

### HTTP methods and status codes

| Method | Purpose | Idempotent | Safe |
|---|---|---|---|
| GET | Retrieve | Yes | Yes |
| HEAD | Headers only | Yes | Yes |
| POST | Create / process | No | No |
| PUT | Replace | Yes | No |
| PATCH | Partial update | No (not guaranteed) | No |
| DELETE | Remove | Yes | No |
| OPTIONS | Supported methods / CORS preflight | Yes | Yes |

| Class | Meaning | Examples |
|---|---|---|
| 1xx | Informational | 100 Continue, 101 Switching Protocols |
| 2xx | Success | 200 OK, 201 Created, 204 No Content |
| 3xx | Redirection | 301 Moved Permanently, 302 Found, 304 Not Modified |
| 4xx | Client error | 400, 401 Unauthorized, 403 Forbidden, 404, 429 Too Many Requests |
| 5xx | Server error | 500, 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout |

### HTTP vs HTTPS

| Feature | HTTP | HTTPS |
|---|---|---|
| Full form | HyperText Transfer Protocol | HTTP Secure (HTTP over TLS) |
| Default port | 80 | 443 |
| Encryption | None — plaintext | TLS encryption |
| Integrity | No (can be modified in transit) | Yes (AEAD / MAC) |
| Authentication | None | Server authenticated by certificate (client optional, mTLS) |
| Certificate | Not needed | Required (CA-signed) |
| URL scheme | `http://` | `https://` |
| Vulnerable to | Sniffing, MITM, injection | Much harder (if certificate validated) |
| Speed | Slightly less overhead | Small handshake cost; modern TLS 1.3 + HTTP/2 often faster overall |
| SEO / browsers | Marked "Not secure" | Preferred; required for HTTP/2 in browsers, service workers, etc. |
| OSI layer of security | — | TLS between application and transport |

### HTTP versions

| Version | Year | Key features |
|---|---|---|
| HTTP/1.0 | 1996 | One request per TCP connection |
| HTTP/1.1 | 1997 (now RFC 9112) | Persistent connections (keep-alive), `Host` header mandatory, chunked transfer, pipelining (rarely used) — suffers head-of-line (HOL) blocking |
| HTTP/2 | 2015 (now RFC 9113) | Binary framing, multiplexed streams over one TCP connection, HPACK header compression, server push (deprecated in browsers) — TCP-level HOL blocking remains |
| HTTP/3 | 2022 (RFC 9114) | Runs over **QUIC** (UDP), TLS 1.3 built in, independent streams (no TCP HOL blocking), faster setup (1-RTT / 0-RTT), connection migration |

## Real-world example

Logging in to a bank: browser connects to `https://bank.com` on 443, validates the bank's certificate, and sends the password inside TLS. On a public Wi-Fi, an attacker sniffing traffic sees only the destination IP and SNI hostname, not the URL path, cookies or password. With plain HTTP, all of these would be visible and modifiable. **HSTS** (`Strict-Transport-Security` header) makes the browser refuse plain HTTP for the domain in future.

## Advantages / Disadvantages

| | HTTP | HTTPS |
|---|---|---|
| Pros | Simple, no certificate, easy debugging | Confidentiality, integrity, authentication, trust, SEO |
| Cons | Insecure, data visible and alterable | Certificate management, slight handshake CPU/latency, harder to inspect traffic |

## Key points to remember

- HTTP = 80, HTTPS = 443; HTTP/3 = UDP 443 (QUIC).
- HTTP is stateless; state via cookies, sessions, tokens.
- HTTPS = HTTP + TLS; TLS uses asymmetric crypto for key exchange/auth and symmetric crypto for data.
- TLS 1.3: 1-RTT handshake, only forward-secret (ECDHE) key exchange; SSL and TLS 1.0/1.1 are deprecated.
- Certificate validation: trusted CA chain, hostname matches (SAN), not expired/revoked.
- HTTPS hides URL path, headers and body, but not destination IP or (without ECH) SNI hostname.
- HTTP/2 = multiplexing over TCP; HTTP/3 = QUIC over UDP, fixes TCP head-of-line blocking.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
