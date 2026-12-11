# HTTP vs HTTPS — Interview Questions & Answers

## Basic

### Q1. What is HTTP?
An application-layer, stateless, request/response protocol for transferring web resources (HTML, JSON, images). Clients send methods like GET/POST; servers reply with status codes and content. Default port 80, runs over TCP (HTTP/3 over QUIC/UDP).

### Q2. What is HTTPS and how is it different from HTTP?
HTTPS is HTTP over TLS on port 443. It adds encryption (confidentiality), integrity (tamper detection) and server authentication via certificates. HTTP sends everything in plaintext on port 80.

### Q3. What does "HTTP is stateless" mean?
The server keeps no memory of previous requests; each request carries all needed information. Sessions are implemented with cookies, server-side session stores, or tokens like JWT.

### Q4. Name common HTTP status codes.
200 OK, 201 Created, 204 No Content, 301 Moved Permanently, 302 Found, 304 Not Modified, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Too Many Requests, 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout.

### Q5. What is an SSL/TLS certificate?
An X.509 document that binds a domain name to a public key, signed by a trusted Certificate Authority. It lets the client verify it is talking to the genuine server and enables secure key exchange.

## Intermediate

### Q6. Explain the TLS handshake briefly.
TLS 1.3: ClientHello (versions, ciphers, key share, SNI) → ServerHello (chosen cipher, key share) → both derive keys via ECDHE → server sends encrypted certificate, CertificateVerify and Finished → client verifies and sends Finished. 1 RTT. Then data is encrypted with symmetric keys. TLS 1.2 takes 2 RTTs.

### Q7. Why use both asymmetric and symmetric encryption in HTTPS?
Asymmetric crypto (ECDHE, RSA/ECDSA signatures) solves key exchange and authentication without a pre-shared secret, but is slow. Symmetric ciphers (AES-GCM, ChaCha20) are fast for bulk data. So the handshake establishes a shared symmetric session key.

### Q8. GET vs POST?
| GET | POST |
|---|---|
| Parameters in URL query string | Data in request body |
| Safe and idempotent | Not idempotent |
| Cacheable, bookmarkable | Not cached by default |
| URL length limited (practical) | Large payloads |
Both are equally visible in plain HTTP; both are encrypted in HTTPS (but URLs may end up in logs/history).

### Q9. Compare HTTP/1.1, HTTP/2 and HTTP/3.
HTTP/1.1: text, persistent connections, one outstanding request per connection in practice (browsers open ~6 connections). HTTP/2: binary framing, multiplexing many streams on one TCP connection, HPACK header compression, but TCP head-of-line blocking on loss. HTTP/3: over QUIC (UDP), built-in TLS 1.3, independent streams, faster setup, connection migration.

### Q10. What is HSTS?
HTTP Strict Transport Security: the server sends `Strict-Transport-Security: max-age=...; includeSubDomains` so the browser uses only HTTPS for that domain for the given period, preventing SSL-stripping downgrade attacks. Preload lists cover even the first visit.

## Advanced

### Q11. The browser shows "Your connection is not private". What could be wrong?
Expired certificate, hostname not in the certificate's SAN, missing intermediate certificate on the server, self-signed or untrusted CA, wrong client system clock, or an intercepting proxy/MITM. Check with `openssl s_client -connect host:443 -servername host -showcerts`.

### Q12. Can an attacker on public Wi-Fi see anything when you use HTTPS?
They can see your IP, destination IP, port 443, timing and size of traffic, DNS queries (unless DoH/DoT), and the SNI hostname (unless Encrypted Client Hello). They cannot see the URL path, query, headers, cookies or body.

### Q13. How does a corporate proxy inspect HTTPS traffic?
TLS interception: the proxy terminates the client's TLS using a certificate generated on the fly and signed by a corporate root CA installed on employee devices, then opens a separate TLS connection to the real server. Certificate pinning or mTLS apps may break under this.

### Q14. How would you migrate a site from HTTP to HTTPS?
Obtain a certificate (e.g., Let's Encrypt via ACME, auto-renew), configure TLS 1.2/1.3 only with strong ciphers, 301-redirect all HTTP to HTTPS, fix mixed content (http:// assets), update canonical URLs/sitemaps, enable HSTS gradually (short max-age first), and enable HTTP/2.

### Q15. What is forward secrecy and why does TLS 1.3 mandate it?
With ephemeral key exchange (ECDHE), each session key is derived from temporary keys that are discarded, so stealing the server's long-term private key later does not decrypt recorded past traffic. TLS 1.3 removed static RSA key exchange to guarantee this.
