# ICANN and Root Servers — Diagrams

## 1. Internet identifier governance

```mermaid
flowchart TD
    ICANN["ICANN - policy and coordination"] --> PTI["PTI - performs IANA functions"]
    PTI --> RZ["DNS root zone management"]
    PTI --> NUM["Number resources: IPv4, IPv6, ASNs"]
    PTI --> PP["Protocol parameter registries (ports, protocol numbers)"]
    RZ --> RZM["Root Zone Maintainer (Verisign) publishes zone"]
    RZM --> RS["13 root server identities a to m"]
    NUM --> RIR["5 RIRs: ARIN, RIPE NCC, APNIC, LACNIC, AFRINIC"]
    RIR --> LIR["ISPs / LIRs / NIRs"]
    LIR --> EU["End users"]
    ICANN --> REG["gTLD registries (Verisign for .com)"]
    ICANN --> RAR["Accredited registrars (GoDaddy, Namecheap)"]
    RAR --> RNT["Registrants (domain owners)"]
    RAR -->|"EPP"| REG
```

## 2. Resolution of www.example.com starting at the root

```mermaid
sequenceDiagram
    participant U as UserPC
    participant R as RecursiveResolver
    participant Root as RootServer
    participant TLD as ComTLDServer
    participant Auth as AuthoritativeNS
    U->>R: A record for www.example.com
    R->>Root: www.example.com
    Root-->>R: Referral to .com servers (a.gtld-servers.net ...)
    R->>TLD: www.example.com
    TLD-->>R: Referral to ns1.example.com
    R->>Auth: www.example.com
    Auth-->>R: A 93.184.215.14
    R-->>U: Answer (cached for TTL)
```

## 3. Anycast for a root server identity

```mermaid
flowchart LR
    U1["Resolver in Mumbai"] -->|"query 199.7.83.42"| N1["L-root instance Mumbai"]
    U2["Resolver in Frankfurt"] -->|"query 199.7.83.42"| N2["L-root instance Frankfurt"]
    U3["Resolver in Sao Paulo"] -->|"query 199.7.83.42"| N3["L-root instance Sao Paulo"]
    N1 --- Z["Same root zone data, same IP announced by BGP everywhere"]
    N2 --- Z
    N3 --- Z
```

BGP routes each resolver to the nearest instance announcing the same address.

## DNS hierarchy

```text
                         . (root)  <- 13 identities a-m.root-servers.net
          _______________|________________________________
         |          |          |          |               |
       .com       .org       .net        .in            .app     <- TLDs (registries)
     (Verisign)   (PIR)   (Verisign)   (NIXI)        (Google)
         |
    example.com                      <- registrant's zone (authoritative NS)
         |
   www.example.com                   <- host record (A / AAAA)

Address allocation:
  IANA (/8 IPv4 blocks, /12 IPv6 blocks)
    -> RIR (APNIC)
       -> NIR / LIR (e.g. an ISP)
          -> customer (e.g. 203.0.113.0/24)
```
