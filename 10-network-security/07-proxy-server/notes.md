# Proxy Server

> Network Security · Topic 7

## Definition

A **proxy server** is an intermediary that receives requests from one party and forwards them to another on its behalf, then relays the response back. Instead of the client talking directly to the destination, it talks to the proxy, which opens its own connection. Proxies mostly work at the **application layer** (HTTP/HTTPS proxies, SOCKS at the session layer) and are used for **security, privacy, caching, filtering, logging and load distribution**. HTTP proxy behaviour is defined in **RFC 9110** (semantics, `CONNECT`, `Via`), forwarding headers in **RFC 7239** (`Forwarded`), and SOCKS5 in **RFC 1928**.

## How it works

### Forward proxy (client side)

1. Client (browser) is configured with the proxy address (e.g. `proxy.corp.local:3128`), via PAC/WPAD file, or traffic is intercepted transparently.
2. For HTTP, client sends the full URL: `GET http://example.com/page HTTP/1.1`.
3. For HTTPS, client sends `CONNECT example.com:443 HTTP/1.1`; the proxy opens a TCP tunnel and relays encrypted bytes (or performs TLS inspection if configured).
4. Proxy checks policy (user auth, URL category, malware), serves from **cache** if possible, otherwise connects to the origin **using its own IP**.
5. Response comes back to the proxy, is scanned/logged/cached, then returned to the client.

### Reverse proxy (server side)

1. DNS for `www.example.com` points to the reverse proxy.
2. Client connects to it, thinking it is the real server; proxy terminates TLS.
3. Proxy applies rules (WAF, rate limits, caching, compression), chooses a backend (load balancing), and forwards the request, adding `X-Forwarded-For` / `X-Forwarded-Proto`.
4. Backend responds to the proxy, which returns the response to the client. Backends' IPs are never exposed.

## Key concepts / types

### Forward vs reverse proxy

| Aspect | Forward proxy | Reverse proxy |
|---|---|---|
| Acts on behalf of | Clients | Servers |
| Placed | Near clients (edge of corporate network) | In front of servers (data center / CDN edge) |
| Who knows about it | Client is configured (or intercepted) | Client is unaware |
| Hides | Client identity/IP from servers | Server identity/IPs from clients |
| Main uses | Content filtering, access control, caching, anonymity, egress logging, TLS inspection | Load balancing, TLS termination, caching, compression, WAF, DDoS absorption, single entry point |
| Examples | Squid, Zscaler, Blue Coat, corporate web gateway | Nginx, HAProxy, Envoy, Traefik, Cloudflare, AWS ALB/CloudFront |

### Anonymity levels (forward proxies)

| Type | Reveals it's a proxy? | Reveals client IP? | Headers |
|---|---|---|---|
| **Transparent proxy** | Yes (or client unaware it's there) | Yes | Sends `X-Forwarded-For: <client IP>` and `Via` |
| **Anonymous proxy** | Yes | No | Sends `Via`/proxy headers but hides client IP |
| **Elite (high-anonymity) proxy** | No | No | Strips all proxy headers; looks like a normal client |
| Distorting proxy | Yes | Sends a fake IP | Fake `X-Forwarded-For` |

Note: "transparent" also means **intercepting proxy** — the network redirects traffic (e.g. WCCP or policy routing to port 3128) without any client configuration; common in ISPs, schools and captive portals.

### Other proxy types

| Type | Description |
|---|---|
| HTTP/HTTPS proxy | Understands HTTP; uses `CONNECT` for HTTPS tunnels |
| SOCKS4/SOCKS5 proxy | Protocol-agnostic TCP (and UDP in SOCKS5) relay, port 1080; supports auth (RFC 1928) |
| Caching proxy | Stores responses to reduce bandwidth and latency (Squid, Varnish) |
| Residential / datacenter proxies | IP source type used for scraping/geo-testing |
| CDN | Globally distributed reverse caching proxies |
| SSL/TLS-inspecting proxy | Decrypts HTTPS using a corporate root CA installed on endpoints |

### How proxies protect a network

| Protection | How |
|---|---|
| Hide internal IPs | Outside servers only see the proxy's IP (forward); clients only see the proxy (reverse) |
| Content filtering | Block URL categories (malware, gambling), file types, applications |
| Caching | Fewer outbound requests, faster responses, reduced origin load |
| Access control | Authenticate users (Kerberos/NTLM/LDAP), allow only approved destinations, egress choke point |
| Logging / auditing | Every request logged per user for forensics and compliance |
| TLS inspection | Decrypt, scan and re-encrypt HTTPS to find threats/data leaks (DLP) |
| Malware scanning | Integrate antivirus/sandbox (ICAP) for downloads |
| DDoS absorption (reverse) | Absorbs/filters floods, rate-limits, hides origin, connection pooling |
| Protocol normalization | Drops malformed requests, enforces HTTP compliance (anti-smuggling) |

### X-Forwarded-For and related headers

```http
X-Forwarded-For: 203.0.113.7, 10.0.0.5
X-Forwarded-Proto: https
X-Forwarded-Host: www.example.com
Forwarded: for=203.0.113.7;proto=https;by=10.0.0.5   (RFC 7239 standard)
Via: 1.1 proxy1.example.net
```

- `X-Forwarded-For` (de facto standard) is a comma-separated list: the leftmost is the original client, each proxy appends the IP it received from.
- It can be **spoofed** by clients; trust only entries added by your own known proxies (e.g. Nginx `set_real_ip_from` + `real_ip_header X-Forwarded-For`, rightmost-untrusted approach).
- Alternative at L4: **PROXY protocol** (HAProxy) passes the client IP in a header prepended to the TCP stream.

### Proxy vs VPN vs firewall

| Feature | Proxy | VPN | Firewall |
|---|---|---|---|
| Layer | Mostly application (HTTP) / session (SOCKS) | Network (IPsec) or transport/app (TLS-based, WireGuard over UDP) | Network/transport (L3–L4), NGFW up to L7 |
| Scope | Per-application traffic configured to use it | All device traffic (full tunnel) or selected routes | All traffic passing the boundary |
| Encryption | Not by itself (HTTPS end-to-end or proxy TLS) | Yes, encrypted tunnel | No (not its job) |
| Hides IP | Yes, from destination | Yes, from destination and local network | No (NAT can) |
| Main purpose | Intermediary: filtering, caching, anonymity, load balancing | Secure private connectivity over public networks | Allow/deny traffic by policy |
| Example | Squid, Nginx | OpenVPN, WireGuard, IPsec | iptables/nftables, pfSense, Palo Alto |

### Examples

- **Squid**: classic forward caching proxy (default port **3128**), ACLs, ICAP for antivirus.
- **Nginx**: reverse proxy, load balancer, TLS termination, caching (`proxy_pass http://backend;`).
- **HAProxy**: high-performance L4/L7 load balancer and reverse proxy, PROXY protocol.
- Others: Envoy, Traefik, Varnish (cache), Apache `mod_proxy`, Cloudflare, Zscaler (cloud forward proxy).

```nginx
location / {
    proxy_pass http://app_servers;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

## Real-world example

A company routes all employee web traffic through a forward proxy (Zscaler or Squid): it authenticates users, blocks malware and social media during work hours, decrypts HTTPS to scan downloads, caches software updates and logs every visit. The company's public website sits behind a reverse proxy (Cloudflare → Nginx), which terminates TLS, caches static files, absorbs DDoS traffic, and load-balances across app servers that are not reachable from the Internet. Application logs read the real client IP from `X-Forwarded-For`.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Hides internal topology/IPs | Single point of failure/bottleneck unless clustered |
| Centralized filtering, logging and policy | TLS inspection raises privacy and compliance concerns, breaks certificate pinning |
| Caching saves bandwidth, speeds responses | Stale cache issues |
| Load balancing and TLS offload (reverse) | Extra hop adds latency |
| Absorbs attacks, protects origin | Misconfigured open proxies get abused by attackers |
| Bypass geo-restrictions (forward) | Free public proxies may log/inject traffic |

## Key points to remember

- Forward proxy = acts for clients (hides clients); reverse proxy = acts for servers (hides servers).
- HTTPS through a forward proxy uses `CONNECT host:443` tunnels.
- Transparent proxies reveal client IP; anonymous hide IP but reveal proxy; elite hide both.
- Intercepting ("transparent") proxies need no client configuration.
- `X-Forwarded-For` lists client then proxies; standard form is `Forwarded` (RFC 7239); can be spoofed — trust only your proxies.
- Proxy ≠ VPN (no tunnel encryption of all traffic) ≠ firewall (policy enforcement on all traffic).
- Squid port 3128, SOCKS 1080; Nginx/HAProxy are common reverse proxies.
- Reverse proxies provide load balancing, TLS termination, caching, WAF, DDoS absorption.
- References: [MDN – Proxy servers and tunneling](https://developer.mozilla.org/en-US/docs/Web/HTTP/Proxy_servers_and_tunneling), [MDN – X-Forwarded-For](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Forwarded-For), [RFC 7239](https://www.rfc-editor.org/rfc/rfc7239).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
