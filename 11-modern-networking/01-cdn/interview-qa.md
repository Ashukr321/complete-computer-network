# CDN (Content Delivery Network) — Interview Questions & Answers

## Basic

### Q1. What is a CDN?
A globally distributed set of edge servers (PoPs) that cache and serve content near users and proxy the rest back to the origin. It reduces latency, offloads the origin, and improves availability and DDoS resilience.

### Q2. What is an edge server / PoP and what is the origin?
A PoP (Point of Presence) is a data center location with edge servers that cache and serve content. The origin is the authoritative server (web app, S3 bucket) holding the original content.

### Q3. What is a cache hit and a cache miss?
Hit: the edge has a fresh copy and serves it directly. Miss: the edge lacks the object (or it expired), fetches it from origin/parent, stores it, then serves it. Hit ratio = hits / total requests.

### Q4. How does a user reach the nearest edge?
Through DNS (CNAME to the CDN, which answers with the IP of a nearby PoP based on resolver location/latency) or anycast (one IP announced from all PoPs via BGP, so routing picks the closest).

### Q5. What content should be served via a CDN?
Static assets (images, CSS, JS, fonts), media/video segments (HLS/DASH), downloads, and public HTML or API responses that can tolerate short TTLs. Personalized/sensitive responses should be `private` or `no-store`, though they can still benefit from dynamic acceleration.

## Intermediate

### Q6. `max-age` vs `s-maxage` vs `no-cache` vs `no-store`?
| Directive | Meaning |
|-----------|---------|
| `max-age=N` | Fresh for N seconds in any cache |
| `s-maxage=N` | Fresh for N seconds in shared caches (CDN), overrides max-age there |
| `no-cache` | May be stored but must be revalidated before use |
| `no-store` | Must not be stored anywhere |

### Q7. How do you deploy new JS/CSS without users getting stale files?
Use content-hashed filenames (`app.3f9a1c.js`) with `max-age=31536000, immutable`, and serve `index.html` with a short TTL or `no-cache`. New deploy = new filenames referenced by fresh HTML; no purge needed.

### Q8. Push vs pull CDN?
Pull: edge fetches from origin on first request (lazy, easy, first request slower). Push: you upload content to the CDN ahead of time (good for big, rarely changing files, needs sync management). Most web CDNs are pull.

### Q9. How does a CDN speed up dynamic, uncacheable content?
- TCP/TLS handshakes terminate at a nearby edge (low RTT).
- Edge keeps warm, persistent, multiplexed connections to origin.
- Traffic rides an optimized private backbone with smart routing instead of default BGP paths.
- Compression, HTTP/2/3 to the client, micro-caching, edge compute for logic at the edge.

### Q10. What is an origin shield / tiered caching?
An intermediate cache layer between edges and origin. All edges fetch misses from the shield, so the origin receives roughly one request per object instead of one per PoP. Combined with request collapsing, it prevents thundering herds on the origin.

## Advanced

### Q11. After a deploy, some users see the old site for hours. How do you debug?
Check response headers (`Age`, `X-Cache`, `Cache-Control`, `ETag`) at the CDN and in the browser. Likely causes: HTML cached with long TTL, non-versioned asset names, browser cache holding old `max-age`, Service Worker cache. Fix: short TTL / `no-cache` for HTML, versioned assets, purge HTML by URL or tag, update service worker strategy.

### Q12. Users see another user's account page. What happened and how do you prevent it?
A personalized response was cached in a shared cache: the origin returned it without `private`/`no-store` and the CDN cached it (or **web cache deception**: `/account/profile.css` mapped to the account page and cached due to the `.css` extension rule). Prevent: `Cache-Control: private, no-store` on authenticated responses, cache only by explicit path rules, do not cache responses with `Set-Cookie`, normalize cache keys, purge immediately.

### Q13. How does a CDN help against DDoS, and how can attackers bypass it?
Anycast spreads volumetric attacks across hundreds of PoPs with Tbps capacity; edges absorb SYN floods, apply WAF/rate limits/bot detection, and serve cached content without touching origin. Bypass: attacker discovers the **origin IP** (old DNS records, email headers, subdomains) and attacks it directly. Mitigate by allowlisting only CDN IP ranges or using authenticated origin pulls / private tunnels.

### Q14. Design a CDN strategy for a video streaming platform.
- Encode to HLS/DASH segments (2-6 s chunks) at multiple bitrates; segments are immutable -> long TTL.
- Manifests short TTL (live) or long (VOD).
- Pre-position (push) popular titles to edges / ISP-embedded caches; pull for long tail.
- Origin shield + request collapsing for live events.
- Signed URLs/cookies for access control, multi-CDN with DNS steering for resilience.

### Q15. What is cache poisoning and how do you defend against it?
An attacker sends a request with an **unkeyed** input (e.g. `X-Forwarded-Host: evil.com`) that changes the response, which the CDN then caches and serves to everyone. Defend: do not reflect unkeyed headers, include relevant headers in the cache key or strip them at the edge, keep `Vary` correct, validate Host, and do not cache error responses carelessly.
