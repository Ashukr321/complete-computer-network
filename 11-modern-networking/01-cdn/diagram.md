# CDN (Content Delivery Network) — Diagrams

## 1. CDN architecture

```mermaid
flowchart LR
    U1["User in Mumbai"] --> P1["Edge PoP Mumbai"]
    U2["User in London"] --> P2["Edge PoP London"]
    U3["User in New York"] --> P3["Edge PoP New York"]
    P1 --> SH["Origin shield (regional tier)"]
    P2 --> SH
    P3 --> SH
    SH --> O["Origin server or S3 bucket"]
```

Users hit the nearest PoP; misses go through a shield tier so the origin sees few requests.

## 2. Request flow: cache miss then hit

```mermaid
sequenceDiagram
    participant U as User browser
    participant D as DNS
    participant E as Edge PoP
    participant O as Origin
    U->>D: Resolve www.example.com
    D-->>U: CNAME to CDN, IP of nearest PoP (GeoDNS or anycast)
    U->>E: GET /logo.png (TCP and TLS terminate at edge)
    E->>E: Lookup cache key - MISS
    E->>O: GET /logo.png
    O-->>E: 200 OK, Cache-Control max-age=86400
    E-->>U: 200 OK, X-Cache MISS
    U->>E: GET /logo.png (another user later)
    E-->>U: 200 OK from cache, X-Cache HIT, Age 300
```

The first request populates the edge cache; later requests never reach the origin until the TTL expires.

## 3. Edge cache decision

```mermaid
flowchart TD
    A["Request arrives at edge"] --> B{"Cacheable per rules and Cache-Control?"}
    B -- "No" --> F["Forward to origin over warm connection"]
    B -- "Yes" --> C{"Object in cache?"}
    C -- "No" --> F
    C -- "Yes" --> D{"Fresh, TTL not expired?"}
    D -- "Yes" --> H["Serve HIT"]
    D -- "No" --> R["Revalidate with If-None-Match"]
    R --> S{"Origin returns 304?"}
    S -- "Yes" --> H
    S -- "No, 200 new body" --> St["Store and serve"]
    F --> St
```

Freshness is checked first; stale objects are revalidated cheaply with conditional requests.

```text
Anycast routing:
             BGP announces 104.16.0.1 from every PoP
   [User A] --> ISP --> nearest PoP (Delhi)      104.16.0.1
   [User B] --> ISP --> nearest PoP (Frankfurt)  104.16.0.1
   [User C] --> ISP --> nearest PoP (Virginia)   104.16.0.1
   Same IP, different physical servers. DDoS traffic is spread across all PoPs.
```
