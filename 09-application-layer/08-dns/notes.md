# DNS (Domain Name System)

> Application Layer (OSI Layer 7) · Topic 8

## Definition

**DNS** is the Internet's distributed, hierarchical naming system that translates human-readable domain names (e.g. `www.example.com`) into IP addresses (e.g. `93.184.215.14` or an IPv6 address), and stores other data such as mail servers (MX) and text records (TXT). It is often called the "phone book of the Internet". Core specs: **RFC 1034** (concepts) and **RFC 1035** (implementation).

## Why DNS is needed

- Humans remember names, routers route on IP addresses.
- IPs change (server migration, load balancing, CDNs) while names stay the same.
- One name can map to many IPs (load distribution), and services like email need extra metadata (MX).
- A single central hosts file (the original `HOSTS.TXT`) could not scale, so DNS is **distributed** and **delegated**.

## Domain hierarchy

```
                       . (root)
        ┌───────────────┼────────────────┐
       com             org               in        <- TLDs
        │               │                │
     example        wikipedia           co         <- second-level domains
        │                                │
       www                             google      <- subdomain / host
```

| Level | Example | Managed by |
|-------|---------|-----------|
| Root | `.` | 13 named root server identities `a`-`m.root-servers.net` (hundreds of anycast instances), coordinated by IANA |
| TLD | `.com`, `.org`, `.in`, `.uk` | Registries (Verisign for .com, NIXI for .in) |
| Second-level | `example.com` | Domain owner, via a registrar |
| Subdomain | `www.example.com`, `api.example.com` | Domain owner |

- **FQDN** (Fully Qualified Domain Name) ends with the root dot: `www.example.com.`
- A **zone** is the part of the namespace a single authority administers; delegation happens with **NS** records.
- Labels max 63 characters, full name max 253 characters.

## How it works (summary)

1. App calls the OS resolver (`getaddrinfo`). OS checks its **cache** and the `hosts` file.
2. If not found, the **stub resolver** sends a **recursive** query to the configured **recursive resolver** (ISP, 8.8.8.8, 1.1.1.1).
3. The recursive resolver checks its cache. On a miss it **iteratively** asks:
   - a **root** server -> referral to `.com` TLD servers,
   - the **TLD** server -> referral to `example.com`'s authoritative servers,
   - the **authoritative** server -> the final answer (A record).
4. The resolver caches the answer for its **TTL** and returns it to the client.

(Resolver types and resolution are covered in depth on a later day.)

## Key concepts / types

### Record types

| Type | Purpose | Example |
|------|---------|---------|
| **A** | Name -> IPv4 address | `example.com. 3600 IN A 93.184.215.14` |
| **AAAA** | Name -> IPv6 address | `example.com. IN AAAA 2606:2800:21f:cb07:6820:80da:af6b:8b2c` |
| **CNAME** | Alias -> canonical name | `www.example.com. IN CNAME example.com.` |
| **MX** | Mail exchanger for domain, with preference (lower = preferred) | `example.com. IN MX 10 mail.example.com.` |
| **NS** | Authoritative name servers for a zone (delegation) | `example.com. IN NS ns1.example.net.` |
| **TXT** | Arbitrary text: SPF, DKIM, DMARC, domain verification | `example.com. IN TXT "v=spf1 -all"` |
| **PTR** | Reverse: IP -> name | `14.215.184.93.in-addr.arpa. IN PTR example.com.` |
| **SOA** | Start of Authority: primary NS, admin email, serial, refresh, retry, expire, negative-cache TTL | one per zone |
| SRV | Service location (host + port) | `_sip._tcp.example.com` |
| CAA | Which CAs may issue certificates | `0 issue "letsencrypt.org"` |

Rules: a **CNAME cannot coexist** with other records at the same name, so the zone apex (`example.com`) cannot be a CNAME (providers offer ALIAS/ANAME/CNAME-flattening instead). MX and NS must point to names, not CNAMEs.

### Transport: UDP and TCP port 53

| Case | Transport |
|------|-----------|
| Normal queries | **UDP 53** (fast, single packet request/response) |
| Response larger than 512 bytes without EDNS0 (TC bit set) | Retry over **TCP 53** |
| Zone transfers (AXFR/IXFR) between primary and secondary | **TCP 53** |
| DNS over TLS (DoT) | TCP **853** |
| DNS over HTTPS (DoH) | HTTPS **443** |

EDNS0 (RFC 6891) allows UDP payloads larger than 512 bytes (commonly 1232 bytes today).

### Caching and TTL

- Every record has a **TTL** (seconds) set by the zone owner. Resolvers, OS and browsers cache until it expires.
- **Negative caching**: NXDOMAIN answers are cached for the SOA minimum/negative TTL (RFC 2308).
- Low TTL (60-300 s) = fast changes/failover, more queries. High TTL (3600-86400 s) = less load, slow propagation.
- "DNS propagation" is really old cached entries waiting to expire. Lower the TTL **before** a migration.

### Forward vs reverse lookup

| | Forward lookup | Reverse lookup |
|---|---|---|
| Query | Name -> IP | IP -> name |
| Record | A / AAAA | PTR |
| Zone | normal zone (`example.com`) | `in-addr.arpa` (IPv4), `ip6.arpa` (IPv6) |
| Format | `www.example.com` | IP reversed: `1.2.0.192.in-addr.arpa` for `192.0.2.1` |
| Owner | Domain owner | Whoever owns the IP block (ISP/hosting) |
| Used for | Browsing, everything | Mail server checks, logs, traceroute names |

### Useful commands

```
nslookup example.com
nslookup -type=mx gmail.com
dig example.com A +short
dig -x 8.8.8.8              # reverse lookup
dig +trace example.com      # follow root -> TLD -> authoritative
ipconfig /displaydns        # Windows cache
ipconfig /flushdns
resolvectl flush-caches     # Linux systemd-resolved
```

## Real-world example

Typing `www.amazon.in` in a browser: browser cache miss -> OS cache miss -> query to home router/ISP resolver -> resolver (cache miss) asks root, then `.in` TLD servers, then Amazon's authoritative servers -> gets a CNAME to a CDN name, then an A record for the nearest edge server -> cached for the TTL -> browser opens TCP/TLS to that IP.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Distributed and highly scalable | Classic DNS is unencrypted (privacy), fixed by DoT/DoH |
| Caching reduces latency and load | Vulnerable to spoofing/cache poisoning without DNSSEC |
| Decouples names from IPs (migration, load balancing, CDN geo-routing) | Caching delays changes (TTL) |
| Redundant (multiple NS, anycast roots) | Single point of failure for a site if its DNS provider goes down (e.g. Dyn 2016 DDoS) |

## Key points to remember

- DNS maps names to IPs and more. RFC 1034/1035. Hierarchy: root -> TLD -> second-level -> subdomain.
- **UDP 53** for queries, **TCP 53** for zone transfers and large/truncated responses. DoT 853, DoH 443.
- Records: **A** (IPv4), **AAAA** (IPv6), **CNAME** (alias), **MX** (mail, lower preference wins), **NS** (delegation), **TXT** (SPF/DKIM/verification), **PTR** (reverse), **SOA** (zone metadata, serial).
- CNAME cannot be at the zone apex or coexist with other records.
- Client -> resolver is **recursive**; resolver -> root/TLD/authoritative is **iterative**.
- **TTL** controls caching; lower it before migrations. NXDOMAIN is cached too.
- Reverse lookup uses PTR under `in-addr.arpa` with the IP octets reversed.
- **DNSSEC** adds signatures (authenticity), not encryption.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
