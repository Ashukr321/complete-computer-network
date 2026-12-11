# Server Farm — Diagrams

## 1. Server farm with DMZ and load balancing

```mermaid
flowchart LR
    I["Internet clients"] --> R["Edge router"]
    R --> FW1["External firewall"]
    subgraph DMZ["DMZ"]
        LB["Load balancer pair, VIP"]
        W1["Web server 1"]
        W2["Web server 2"]
        W3["Web server 3"]
    end
    FW1 --> LB
    LB --> W1
    LB --> W2
    LB --> W3
    W1 --> FW2["Internal firewall"]
    W2 --> FW2
    W3 --> FW2
    subgraph INT["Internal zone"]
        APP["App servers"]
        DB["Database cluster"]
        SAN["SAN or NAS storage"]
    end
    FW2 --> APP
    APP --> DB
    DB --> SAN
```

Public-facing servers sit in the DMZ; databases and storage are only reachable through the internal firewall.

## 2. Health check and failover

```mermaid
sequenceDiagram
    participant C as Client
    participant LB as Load balancer
    participant S1 as Server 1
    participant S2 as Server 2
    LB->>S1: GET /health
    S1-->>LB: 200 OK
    LB->>S2: GET /health
    Note over S2: Server crashed, no reply
    Note over LB: S2 fails 3 checks, removed from pool
    C->>LB: Request
    LB->>S1: Forward to healthy server
    S1-->>LB: Response
    LB-->>C: Response
```

Failed servers are taken out of rotation automatically and re-added when health checks pass again.

## 3. Choosing a load balancing algorithm

```mermaid
flowchart TD
    A["New request"] --> B{"Need session stickiness?"}
    B -- "Yes" --> C["IP hash or cookie persistence"]
    B -- "No" --> D{"Servers identical and requests short?"}
    D -- "Yes" --> E["Round robin"]
    D -- "No, mixed capacity" --> F["Weighted round robin"]
    D -- "No, long or uneven sessions" --> G["Least connections"]
```

Algorithm choice depends on server homogeneity and session behaviour.

## Spine-leaf data centre fabric

```text
          +---------+         +---------+
          | Spine 1 |         | Spine 2 |
          +---------+         +---------+
           /   |   \           /   |   \
          /    |    \         /    |    \
     +------+ +------+ +------+     (every leaf connects
     |Leaf 1| |Leaf 2| |Leaf 3|      to every spine)
     +------+ +------+ +------+
      | | |    | | |    | | |
     servers  servers  storage
   (rack 1)  (rack 2)  (SAN/NAS)

Any server to any server = 2 hops (leaf - spine - leaf), ECMP across spines
```
