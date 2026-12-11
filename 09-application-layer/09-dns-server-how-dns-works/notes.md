# DNS Server and How DNS Works

> Application Layer (OSI Layer 7) · Topic 9

## Definition

A **DNS server** is a server that participates in the Domain Name System - the distributed, hierarchical database that translates human-readable names (`www.example.com`) into IP addresses and other records. DNS normally uses **UDP port 53** (TCP 53 for large responses and zone transfers), and is defined mainly in **RFC 1034 and RFC 1035**.

Day 2 covered record types; this topic focuses on **the different kinds of DNS servers and how a name is actually resolved**.

## DNS server types

| Server type | Role | Examples |
|---|---|---|
| Stub resolver (client) | Library in the OS that sends a recursive query to a configured resolver; does not walk the tree itself | `getaddrinfo()`, Windows DNS Client service, `systemd-resolved` |
| Recursive resolver (recursive / caching DNS server) | Accepts the client's query and does all the work: queries root, TLD and authoritative servers, caches answers, returns the final answer | ISP resolvers, Google Public DNS `8.8.8.8`, Cloudflare `1.1.1.1`, Quad9 `9.9.9.9`, corporate resolvers, Unbound, BIND |
| Root name server | Top of the hierarchy (the "." zone). Answers with **referrals** to TLD servers | 13 named identities `a.root-servers.net` to `m.root-servers.net` |
| TLD name server | Authoritative for a top-level domain (`.com`, `.org`, `.in`, `.uk`); refers to the domain's authoritative servers | `.com` and `.net` run by Verisign (`a.gtld-servers.net` ...) |
| Authoritative name server | Holds the actual zone data for a domain and gives the **final, authoritative answer** (AA flag set) | `ns1.example.com`, Route 53, Cloudflare DNS, Azure DNS |
| Forwarder | A resolver that forwards queries to another (upstream) resolver rather than recursing itself | Home router, corporate DNS forwarding to ISP/Cloudflare |

Authoritative servers can be **primary** (holds editable master copy of the zone) or **secondary** (gets copies via **zone transfer** - AXFR full / IXFR incremental over TCP 53, triggered by NOTIFY and SOA serial changes).

### Root servers

- There are **13 root server identities** named **A to M** (`a.root-servers.net` ... `m.root-servers.net`), operated by **12 independent organizations** (Verisign runs both A and J), e.g. ICANN (L), NASA (E), US Army (H), RIPE NCC (K), WIDE (M).
- The limit of 13 came from fitting all root NS records and addresses into a 512-byte UDP response.
- Each identity is served by many physical instances worldwide using **anycast** (the same IP announced via BGP from many locations) - well over **1,000 instances** in total. Live map: [root-servers.org](https://root-servers.org/).
- Resolvers learn root addresses from a built-in **root hints** file and refresh it with a priming query.
- Roots do not know `www.example.com`; they only know who runs `.com`.

### Governance

- **ICANN** coordinates the DNS root, policies for gTLDs and accreditation of registrars.
- **IANA** (a function operated by ICANN's affiliate PTI) maintains the **root zone database**, IP address and protocol number registries. Verisign acts as root zone maintainer that publishes the root zone.
- **Registries** run TLDs (Verisign for `.com`); **registrars** (GoDaddy, Namecheap) sell domains to registrants.

## How it works - full resolution of `www.example.com`

1. **Browser cache**: the browser checks its own DNS cache (Chrome: `chrome://net-internals/#dns`).
2. **OS cache and hosts file**: the stub resolver checks the OS cache and the `hosts` file (`/etc/hosts`, `C:\Windows\System32\drivers\etc\hosts`).
3. **Query to recursive resolver**: the stub sends a **recursive query** (RD flag = 1) for `www.example.com A` to the configured resolver (from DHCP or manual, e.g. `1.1.1.1`).
4. **Resolver cache**: if the resolver has a valid cached answer (TTL not expired) it replies immediately.
5. **Root query**: otherwise the resolver sends an **iterative query** to a root server. The root replies with a **referral**: NS records for `.com` plus glue A/AAAA records.
6. **TLD query**: resolver asks a `.com` TLD server. It replies with a referral: NS records for `example.com` (e.g. `a.iana-servers.net`) plus glue if available.
7. **Authoritative query**: resolver asks the `example.com` authoritative server, which returns the **A record** for `www.example.com` (or a CNAME, which the resolver then follows) with the **AA (Authoritative Answer)** flag.
8. **Caching**: the resolver caches every response (referrals and answers) for their **TTL**; also negative answers (NXDOMAIN) for the SOA minimum / negative TTL (RFC 2308).
9. **Answer to client**: the resolver returns the IP to the stub resolver (RA flag = 1), which caches it and hands it to the browser.
10. **Connection**: the browser opens a TCP/QUIC connection to that IP.

In reality the resolver usually already has `.com` and even `example.com` NS records cached, so steps 5-6 are skipped most of the time.

## Key concepts / types

### Recursive vs iterative queries

| Aspect | Recursive query | Iterative query |
|---|---|---|
| Who does the work | The server queried must return the final answer (or an error) | The server returns the best answer it has - often a referral to another server |
| Typical path | Stub resolver -> recursive resolver | Recursive resolver -> root, TLD, authoritative |
| Flag | RD (Recursion Desired) = 1 | RD = 0 typically |
| Load | Heavy on the resolver | Light on root/TLD servers |
| Response | Final answer | Referral (NS + glue) or answer |

Root and TLD servers do **not** offer recursion; open recursive resolvers on the Internet are abused for amplification attacks.

### Caching layers

| Layer | Where | Controlled by |
|---|---|---|
| Browser cache | Chrome, Firefox internal cache | Browser (short, often around 60 s), capped by TTL |
| OS cache | Windows DNS Client (`ipconfig /displaydns`, `ipconfig /flushdns`), macOS mDNSResponder, `systemd-resolved` (`resolvectl flush-caches`) | TTL |
| Router / forwarder cache | Home router, dnsmasq | TTL |
| Recursive resolver cache | ISP, 8.8.8.8, 1.1.1.1 | TTL from authoritative records; negative caching |

**TTL** (seconds) is set by the zone owner. Lowering the TTL before a migration makes changes propagate faster.

### DNS message flags (header)

| Flag | Meaning |
|---|---|
| QR | 0 = query, 1 = response |
| AA | Authoritative Answer |
| TC | Truncated - retry over TCP |
| RD | Recursion Desired |
| RA | Recursion Available |
| RCODE | 0 NOERROR, 2 SERVFAIL, 3 NXDOMAIN, 5 REFUSED |

### DNSSEC

- Adds **authenticity and integrity** (not confidentiality) to DNS data via digital signatures (RFC 4033-4035).
- Records: **RRSIG** (signature over a record set), **DNSKEY** (zone public keys - ZSK and KSK), **DS** (hash of the child's KSK stored in the parent zone), **NSEC/NSEC3** (authenticated denial of existence).
- **Chain of trust**: root zone KSK (trust anchor in resolvers) -> DS for `.com` -> `.com` DNSKEY -> DS for `example.com` -> `example.com` DNSKEY -> RRSIG over `www` A record.
- A validating resolver sets the **AD (Authenticated Data)** flag; on failure returns SERVFAIL.
- Protects against **cache poisoning** (e.g. Kaminsky attack, 2008).

### Encrypted DNS: DoT and DoH

| Feature | Classic DNS (Do53) | DNS over TLS (DoT) | DNS over HTTPS (DoH) |
|---|---|---|---|
| RFC | 1035 | RFC 7858 | RFC 8484 |
| Port | UDP/TCP 53 | TCP 853 | TCP 443 (HTTPS, also HTTP/3) |
| Encryption | None | TLS | TLS within HTTPS |
| Blockable / visible | Easy to see and filter | Easy to identify (dedicated port) | Blends with web traffic |
| Typical user | Everything by default | Android "Private DNS", resolvers | Browsers (Firefox, Chrome), apps |

Also **DoQ** (DNS over QUIC, RFC 9250, UDP 853). DNSSEC = authenticity; DoT/DoH = privacy between client and resolver. They are complementary.

## Real-world example

```
$ dig +trace www.example.com
.                    518400 IN NS a.root-servers.net.     (from root hints)
com.                 172800 IN NS a.gtld-servers.net.     (referral from a root server)
example.com.         172800 IN NS a.iana-servers.net.     (referral from .com TLD)
www.example.com.      86400 IN A  <IP address>            (answer from authoritative)
```

Other useful commands: `nslookup www.example.com 8.8.8.8`, `dig @1.1.1.1 example.com A +dnssec`, `dig example.com NS`, `ipconfig /flushdns`.

## Advantages / Disadvantages of the DNS design

| Advantages | Disadvantages |
|---|---|
| Distributed and hierarchical - scales to billions of names | Caching delays propagation of changes (TTL) |
| Heavy caching reduces load and latency | Classic DNS is unauthenticated and unencrypted (spoofing, snooping) |
| Anycast root/TLD servers give resilience against DDoS | Target of DDoS (e.g. Dyn 2016) and amplification abuse |
| Delegation lets each organization manage its own zone | Misconfiguration (lame delegation, expired DNSSEC signatures) can break whole domains |

## Key points to remember

- DNS = UDP 53 (TCP 53 for >512 bytes without EDNS0, truncation and zone transfers). RFC 1034/1035.
- Server roles: **stub -> recursive resolver -> root -> TLD -> authoritative**.
- **13 root identities (A-M)**, 12 operators, 1,000+ anycast instances; see root-servers.org.
- Client to resolver = **recursive**; resolver to other servers = **iterative** (referrals).
- Caching at browser, OS, router and resolver; governed by **TTL**; negative caching for NXDOMAIN.
- Primary vs secondary authoritative; zone transfer AXFR/IXFR over TCP 53.
- **DNSSEC** = signatures (RRSIG, DNSKEY, DS, NSEC) for integrity, not privacy.
- **DoT** TCP 853, **DoH** TCP 443 - privacy between client and resolver.
- ICANN coordinates; IANA maintains the root zone; registries run TLDs; registrars sell names.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
