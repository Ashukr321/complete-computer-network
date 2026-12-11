# HTTP Keep-Alive — Diagrams

## 1. Without keep-alive (HTTP/1.0 style)

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: SYN
    S->>C: SYN-ACK
    C->>S: ACK + GET /index.html
    S->>C: 200 OK, then close
    C->>S: SYN (new connection)
    S->>C: SYN-ACK
    C->>S: ACK + GET /style.css
    S->>C: 200 OK, then close
```

Every resource pays a new TCP (and TLS) handshake plus slow start.

## 2. With keep-alive (HTTP/1.1 default)

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: SYN
    S->>C: SYN-ACK
    C->>S: ACK
    C->>S: GET /index.html
    S->>C: 200 OK (Keep-Alive timeout=5, max=100)
    C->>S: GET /style.css (same connection)
    S->>C: 200 OK
    C->>S: GET /app.js (same connection)
    S->>C: 200 OK
    Note over C,S: Idle for 5 s, server closes connection
```

## 3. HTTP versions and connection model

```mermaid
flowchart LR
    H10["HTTP/1.0: new connection per request"] --> H11["HTTP/1.1: persistent by default, sequential"]
    H11 --> H2["HTTP/2: one connection, multiplexed streams, Connection header forbidden"]
    H2 --> H3["HTTP/3: multiplexed streams over QUIC/UDP"]
```

## Timeline comparison (RTT = 50 ms, HTTPS with TLS 1.3, 3 requests)

```text
No keep-alive:
|TCP|TLS|REQ1| |TCP|TLS|REQ2| |TCP|TLS|REQ3|      = 9 RTT = 450 ms

Keep-alive (sequential):
|TCP|TLS|REQ1|REQ2|REQ3|                         = 5 RTT = 250 ms

HTTP/2 multiplexing:
|TCP|TLS|REQ1+REQ2+REQ3 in parallel|             = 3 RTT = 150 ms

Load balancer timeout rule:
Client --(LB idle 60 s)--> ALB --(backend keepAliveTimeout 65 s)--> App
backend timeout must be LONGER than LB timeout, else intermittent 502s
```
