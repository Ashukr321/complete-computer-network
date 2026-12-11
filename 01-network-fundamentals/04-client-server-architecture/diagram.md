# Client-Server Architecture — Diagrams

## 1. Request/response cycle

```mermaid
sequenceDiagram
    participant C as Client browser
    participant D as DNS resolver
    participant S as Web server
    participant DB as Database
    C->>D: Resolve api.example.com
    D-->>C: 203.0.113.10
    C->>S: TCP handshake and TLS to port 443
    C->>S: GET /orders
    S->>DB: SELECT orders for user
    DB-->>S: Rows
    S-->>C: 200 OK with JSON
```

The client always initiates; the server listens on a well-known port and replies.

## 2. Three-tier / N-tier architecture

```mermaid
flowchart LR
    U["Clients: browser, mobile app"] --> CDN["CDN and WAF"]
    CDN --> LB["Load balancer"]
    LB --> A1["App server 1, stateless"]
    LB --> A2["App server 2, stateless"]
    A1 --> R["Cache: Redis sessions"]
    A2 --> R
    A1 --> DB["Primary database"]
    A2 --> DB
    DB --> RP["Read replica"]
```

Presentation, application and data tiers scale independently; shared session storage keeps app servers stateless.

## 3. Vertical vs horizontal scaling

```mermaid
flowchart TB
    subgraph V["Vertical scaling"]
        V1["Server 4 CPU 16 GB"] --> V2["Same server 32 CPU 256 GB"]
    end
    subgraph H["Horizontal scaling"]
        LB2["Load balancer"] --> H1["Server A"]
        LB2 --> H2["Server B"]
        LB2 --> H3["Server C"]
    end
```

Vertical scaling hits hardware limits; horizontal scaling adds redundancy but requires stateless design.

## Socket call sequence

```text
        SERVER                               CLIENT
   socket()                             socket()
   bind(port 443)                          |
   listen()                                |
   accept()  <---- TCP 3-way handshake --- connect(server:443)
   recv()    <---------- request --------- send()
   [process]
   send()    ----------- response -------> recv()
   close()   <--------- FIN / ACK -------> close()
```
