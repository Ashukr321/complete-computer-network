# CDN (Content Delivery Network)

> Modern Networking & Web Infrastructure · Topic 1

## Definition

A **Content Delivery Network (CDN)** is a geographically distributed network of proxy servers (**edge servers**) grouped in **Points of Presence (PoPs)** that cache and serve content close to users, and accelerate traffic back to the **origin** server. Goals: lower latency, higher throughput, offload the origin, and absorb attacks. Examples: Cloudflare, Akamai, Amazon CloudFront, Fastly, Google Cloud CDN, Azure Front Door.

## How it works

1. Site owner points a hostname at the CDN, usually `CNAME www.example.com -> example.cdnprovider.net` (or uses the CDN as authoritative DNS).
2. User requests `https://www.example.com/app.js`. DNS resolution routes the user to a **nearby / healthy PoP** using:
   - **GeoDNS / latency-based DNS**: the CDN's DNS returns different IPs based on resolver location (EDNS Client Subnet helps).
   - **Anycast**: the same IP is announced via BGP from every PoP; internet routing delivers packets to the topologically nearest one (Cloudflare style).
3. The edge terminates **TCP and TLS** close to the user (short RTT handshakes).
4. Edge looks up the **cache key** (by default scheme + host + path + query, optionally headers/cookies).
   - **Cache HIT**: serve immediately from memory/SSD.
   - **Cache MISS**: fetch from a parent/shield tier or origin, store according to TTL, then serve.
5. Response returns with headers like `X-Cache: HIT`, `Age: 120`, `CF-Cache-Status: HIT`.
6. When content expires, the edge **revalidates** with the origin (`If-None-Match` / `If-Modified-Since` -> `304 Not Modified`) or refetches.

## Key concepts / types

### Static caching vs dynamic acceleration

| Static content caching | Dynamic content acceleration |
|------------------------|------------------------------|
| Images, CSS, JS, fonts, video segments, downloads | Personalized HTML, API responses, checkout, logins |
| Cached at the edge with TTL | Usually not cacheable (or micro-cached for 1-5 s) |
| Win: no trip to origin at all | Win: faster path to origin |
| Techniques: TTL, versioned URLs, tiered cache | Techniques: TCP/TLS termination at edge, persistent pooled connections edge->origin, route optimization over the CDN backbone (e.g. Cloudflare Argo, Akamai SureRoute), compression, HTTP/2/3 to the client, edge compute |

**Edge compute**: run code at the PoP (Cloudflare Workers, Lambda@Edge, CloudFront Functions, Fastly Compute) for auth checks, A/B tests, redirects, header rewrites, image resizing, personalization.

### Caching controls

| Header / mechanism | Effect |
|--------------------|--------|
| `Cache-Control: public, max-age=31536000, immutable` | Cache 1 year in browser and CDN; perfect for fingerprinted files (`app.3f9a1c.js`) |
| `Cache-Control: s-maxage=600` | TTL for shared caches (CDN) only, overrides `max-age` there |
| `Cache-Control: private` | Only the browser may cache (user-specific) |
| `Cache-Control: no-store` | Nobody caches (sensitive data) |
| `Cache-Control: no-cache` | May store, but must revalidate before each use |
| `stale-while-revalidate=60` | Serve stale while fetching fresh in background |
| `stale-if-error=86400` | Serve stale if origin is down |
| `ETag` / `Last-Modified` | Validators for conditional requests -> `304` |
| `Vary: Accept-Encoding` | Separate cache entries per header value (keep Vary minimal) |
| `Surrogate-Control` / `CDN-Cache-Control` | CDN-only directives, stripped before the browser |

**Purge / invalidation**: by URL, by prefix/wildcard, by **cache tag / surrogate key**, or purge-all. Best practice: cache-busting with versioned filenames instead of purging.

**Cache hit ratio** = hits / (hits + misses). Improve with longer TTLs, normalized cache keys (ignore tracking query params, sort params), tiered caching / **origin shield** (one regional cache in front of origin collapses misses), and request collapsing (coalescing concurrent misses).

### Push vs pull CDN

| | Pull CDN | Push CDN |
|-|----------|----------|
| How content arrives | Edge fetches from origin on first miss | You upload content to CDN storage in advance |
| Setup | Easy: just set origin | Must manage uploads/sync |
| First request | Slower (miss) | Fast (already there) |
| Best for | Websites, frequently changing assets, high-traffic sites | Large, rarely changing files (installers, video libraries), low-traffic sites |
| Storage | Managed by TTL/eviction | You control what is stored |

## Real-world example

Netflix runs its own CDN, **Open Connect**, with appliances inside ISP networks pre-filled (push) overnight with popular titles. A news site uses Cloudflare as a pull CDN: images and JS cached for a year with hashed filenames, HTML cached for 60 s with `stale-while-revalidate`, and the origin IP hidden behind the CDN for DDoS protection.

```http
GET /static/app.3f9a1c.js HTTP/2
Host: www.example.com

HTTP/2 200
cache-control: public, max-age=31536000, immutable
age: 5321
x-cache: Hit from cloudfront
content-encoding: br
```

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Lower latency (shorter RTT, edge TLS) | Cost (bandwidth, requests, features) |
| Origin offload, lower bandwidth bills | Stale content / cache invalidation complexity |
| Scalability for traffic spikes | Risk of caching private data (wrong `Cache-Control`, cache poisoning / web cache deception) |
| DDoS absorption (huge anycast capacity), WAF, bot management | Debugging is harder (multiple layers) |
| High availability (serve stale if origin down) | Vendor lock-in for edge compute; CDN outage = site outage |
| HTTP/2, HTTP/3, Brotli, image optimization for free | TLS keys/data handled by a third party |

## Key points to remember

- Edge/PoP serves cached content; origin is the source of truth.
- Routing: DNS (GeoDNS, CNAME) and/or anycast via BGP.
- HIT = served from edge, MISS = fetched from origin; aim for high hit ratio.
- `s-maxage` targets CDNs; `private`/`no-store` keep user data out of shared caches.
- Use fingerprinted URLs + `immutable` for static assets; purge by tag for content.
- Dynamic acceleration: edge TCP/TLS termination, warm connection pools, optimized backbone routes, edge compute.
- Pull = lazy fetch on miss; Push = pre-upload.
- Lock origin to accept traffic only from the CDN to keep DDoS protection effective.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
