# Proxy Server — Interview Questions & Answers

## Basic

### Q1. What is a proxy server?
An intermediary server that receives client requests and forwards them to the destination on the client's behalf, returning the response. It can filter, cache, log, authenticate, hide addresses and balance load. Most proxies work at the application layer (HTTP) or session layer (SOCKS).

### Q2. Forward proxy vs reverse proxy?
A forward proxy sits in front of clients and accesses the Internet for them (hides clients, filters and logs outbound traffic). A reverse proxy sits in front of servers and receives requests for them (hides servers, load balances, terminates TLS, caches). Clients are configured for forward proxies but are unaware of reverse proxies.

### Q3. What are transparent, anonymous and elite proxies?
- Transparent: passes the client IP (`X-Forwarded-For`) and identifies itself as a proxy.
- Anonymous: identifies as a proxy but hides the client IP.
- Elite/high-anonymity: hides the client IP and does not reveal that it is a proxy at all.

### Q4. Name some proxy software.
Squid (forward caching proxy, port 3128), Nginx and HAProxy (reverse proxy/load balancer), Envoy, Traefik, Varnish (HTTP cache), Apache mod_proxy; cloud services such as Cloudflare (reverse) and Zscaler (forward).

### Q5. How does a proxy improve performance?
By caching frequently requested content close to users (fewer origin requests, lower latency, saved bandwidth), connection reuse/pooling to backends, compression, and in reverse proxies, TLS offload and load balancing across servers.

## Intermediate

### Q6. How does HTTPS work through a forward proxy?
The client sends `CONNECT host:443`; the proxy opens a TCP connection to the target and replies `200 Connection Established`; then the client performs TLS end-to-end through the tunnel. The proxy only sees the hostname (and SNI), not content — unless it performs TLS inspection with a corporate root CA trusted on the clients.

### Q7. What is X-Forwarded-For and why is it risky to trust it?
A header listing the original client IP followed by each proxy's IP (`XFF: client, proxy1, proxy2`), used by backends to learn the real client IP. Clients can send a forged XFF, so apps must trust only entries appended by their own known proxies (configure trusted proxy ranges; take the rightmost untrusted IP). The standardized version is `Forwarded` (RFC 7239).

### Q8. How do proxies protect a network?
Hide internal IPs, enforce access control and user authentication, filter content/URL categories, scan for malware (ICAP/AV), inspect TLS for threats and data leaks, log for audit, and — for reverse proxies — absorb DDoS, rate-limit, apply WAF rules and keep backend servers unreachable directly.

### Q9. Proxy vs VPN vs firewall?
| | Proxy | VPN | Firewall |
|---|---|---|---|
| Purpose | Intermediary for app traffic | Encrypted tunnel for all traffic | Allow/deny by policy |
| Layer | L7/L5 | L3 (IPsec, WireGuard) or TLS-based | L3–L4 (NGFW to L7) |
| Encrypts | No (inherently) | Yes | No |
| Hides IP | Yes | Yes | No |

### Q10. What is a transparent (intercepting) proxy and where is it used?
A proxy that intercepts traffic at the network level (policy-based routing, WCCP, iptables REDIRECT) so clients need no configuration. Used by ISPs for caching, schools/corporates for filtering, and hotels/airports for captive portals. HTTPS interception requires a trusted certificate or works only on SNI/hostname level.

## Advanced

### Q11. Design a reverse proxy layer for a high-traffic web app.
- DNS → CDN (edge caching, DDoS absorption, WAF) → regional L4/L7 load balancers (HAProxy/Nginx/Envoy, active-active with keepalived/VRRP or cloud LB).
- TLS termination with modern ciphers and HTTP/2 or HTTP/3; re-encrypt to backends if required.
- Health checks, least-connections or round-robin, sticky sessions only if needed.
- Rate limiting, request size limits, timeouts; set `X-Forwarded-For`/`X-Forwarded-Proto`.
- Lock origins to accept only proxy IPs; centralized logs and metrics.

### Q12. Your app logs show every request coming from 10.0.0.5. Why and how do you fix it?
The app sees the reverse proxy's IP as the TCP peer. Configure the proxy to send `X-Forwarded-For` (Nginx `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`) and configure the app/web server to trust that proxy and read the real IP (Nginx `real_ip` module, Express `app.set('trust proxy', ...)`, Spring `ForwardedHeaderFilter`). For TCP-level proxies use the PROXY protocol.

### Q13. What are the security risks of an open proxy?
Anyone on the Internet can relay through it: attackers hide their origin for spam, credential stuffing, fraud and attacks, so your IP gets blacklisted and you may be held responsible. It can also be used to reach internal resources (SSRF-like pivot). Mitigate with authentication, source-IP ACLs, disabling `CONNECT` to arbitrary ports, and monitoring.

### Q14. What are the trade-offs of TLS inspection on a corporate proxy?
Pros: detect malware and data exfiltration in encrypted traffic, enforce DLP. Cons: privacy concerns (exclude banking/health categories), needs a corporate root CA on all devices, breaks certificate pinning and some apps (mutual TLS), adds latency and CPU cost, and the proxy becomes a high-value target holding decrypted data. Weak re-encryption can downgrade security.

### Q15. How can a reverse proxy mitigate a DDoS attack, and what are its limits?
It absorbs and filters traffic before the origin: connection limits, rate limiting per IP/token, SYN cookies, caching (so floods hit cache, not app), challenge pages, blocking bad IPs/countries, and hiding the origin IP. Limits: a single proxy can be overwhelmed by volumetric (Gbps) attacks — you need anycast CDN/scrubbing providers upstream — and an exposed origin IP lets attackers bypass the proxy entirely.
