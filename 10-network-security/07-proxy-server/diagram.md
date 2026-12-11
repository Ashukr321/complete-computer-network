# Proxy Server — Diagrams

## 1. Forward proxy vs reverse proxy

```mermaid
flowchart LR
    subgraph CORP["Corporate network"]
        C1["Employee PC 1"]
        C2["Employee PC 2"]
        FP["Forward proxy - Squid"]
    end
    C1 --> FP
    C2 --> FP
    FP -->|"Sees only proxy IP"| INET["Internet"]
    INET --> RP["Reverse proxy - Nginx or HAProxy"]
    subgraph DC["Website data center"]
        RP --> S1["App server 1"]
        RP --> S2["App server 2"]
        RP --> S3["App server 3"]
    end
```

The forward proxy speaks for the clients; the reverse proxy speaks for the servers.

## 2. HTTPS through a forward proxy using CONNECT

```mermaid
sequenceDiagram
    participant B as Browser
    participant P as Forward proxy
    participant O as Origin example.com
    B->>P: CONNECT example.com:443 HTTP/1.1
    P->>P: Authenticate user, check URL policy
    P->>O: Open TCP connection to port 443
    P-->>B: HTTP/1.1 200 Connection Established
    B->>O: TLS handshake through the tunnel
    B->>O: Encrypted HTTP request
    O-->>B: Encrypted HTTP response
    Note over P: Proxy only relays bytes unless TLS inspection is enabled
```

Without TLS inspection the proxy sees only the hostname, not the encrypted content.

## 3. X-Forwarded-For through a proxy chain

```mermaid
sequenceDiagram
    participant C as Client 203.0.113.7
    participant CDN as CDN edge 198.51.100.2
    participant LB as Nginx 10.0.0.5
    participant APP as App server
    C->>CDN: GET / with no XFF
    CDN->>LB: GET / with XFF 203.0.113.7
    LB->>APP: GET / with XFF 203.0.113.7, 198.51.100.2
    Note over APP: Real client is the leftmost trusted entry, 203.0.113.7
```

Each proxy appends the address it received the request from; the app must trust only entries added by known proxies.

## 4. Where proxy, VPN and firewall sit

```text
 [ Client ] ==== VPN tunnel (encrypts ALL traffic, L3) ==== [ VPN gateway ]
     |
     |  HTTP / SOCKS (per application, L7 / L5)
     v
 [ Forward proxy ] --> [ Firewall: allow/deny by IP, port, app ] --> Internet
                                                                       |
                                       [ Reverse proxy / WAF ] <-------+
                                                |
                                         [ Web servers ]
```

A VPN tunnels everything, a proxy mediates specific application traffic, and a firewall enforces policy on all traffic at the boundary.
