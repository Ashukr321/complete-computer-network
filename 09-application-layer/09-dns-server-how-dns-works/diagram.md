# DNS Server and How DNS Works — Diagrams

## 1. Full resolution of www.example.com

```mermaid
sequenceDiagram
    participant B as Browser
    participant OS as StubResolver
    participant R as RecursiveResolver
    participant Root as RootServer
    participant TLD as ComTLDServer
    participant Auth as AuthoritativeServer
    B->>OS: Resolve www.example.com (browser cache miss)
    OS->>R: Recursive query A www.example.com (RD=1)
    Note over R: Cache miss
    R->>Root: Iterative query www.example.com
    Root->>R: Referral - NS for com plus glue
    R->>TLD: Iterative query www.example.com
    TLD->>R: Referral - NS for example.com plus glue
    R->>Auth: Iterative query www.example.com
    Auth->>R: Answer A record (AA flag, TTL)
    Note over R: Cache all responses for their TTL
    R->>OS: Final answer (RA=1)
    OS->>B: IP address
```

The client asks once recursively; the resolver walks the hierarchy iteratively.

## 2. DNS hierarchy

```mermaid
flowchart TD
    ROOT["Root zone (dot) - 13 identities A to M"] --> COM["com TLD"]
    ROOT --> ORG["org TLD"]
    ROOT --> CCTLD["in TLD (ccTLD)"]
    COM --> EX["example.com authoritative servers"]
    COM --> GO["google.com authoritative servers"]
    EX --> WWW["www.example.com A record"]
    EX --> MAIL["mail.example.com MX target"]
```

Each level delegates authority for the next level down using NS records.

## 3. Lookup order across caching layers

```mermaid
flowchart LR
    A["Browser cache"] -->|"miss"| B["OS cache and hosts file"]
    B -->|"miss"| C["Router or forwarder cache"]
    C -->|"miss"| D["Recursive resolver cache"]
    D -->|"miss"| E["Root, TLD, authoritative walk"]
    A -->|"hit"| Z["Return IP"]
    B -->|"hit"| Z
    C -->|"hit"| Z
    D -->|"hit"| Z
    E --> Z
```

Most lookups are answered from a cache and never reach the root.

## 4. DNSSEC chain of trust

```text
 Root zone (.)          DNSKEY (root KSK = trust anchor in resolver)
      |                 DS record for com  (signed by root)
      v
 com zone               DNSKEY (com)  - must match DS in root
      |                 DS record for example.com (signed by com)
      v
 example.com zone       DNSKEY (example.com) - must match DS in com
                        RRSIG over www.example.com A  -> validated
```

## 5. DNS message format

```text
+---------------------------------------------+
| Header (12 bytes): ID, QR, Opcode, AA, TC,  |
|   RD, RA, RCODE, QDCOUNT, ANCOUNT, NSCOUNT, |
|   ARCOUNT                                   |
+---------------------------------------------+
| Question:   www.example.com  IN  A          |
+---------------------------------------------+
| Answer:     resource records                |
+---------------------------------------------+
| Authority:  NS records (referrals)          |
+---------------------------------------------+
| Additional: glue A/AAAA, OPT (EDNS0)        |
+---------------------------------------------+
```
