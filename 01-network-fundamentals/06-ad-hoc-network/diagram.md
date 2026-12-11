# Ad Hoc Network — Diagrams

## 1. Infrastructure mode vs ad hoc mode

```mermaid
flowchart LR
    subgraph INFRA["Infrastructure mode"]
        AP["Access point"]
        L1["Laptop"] --- AP
        P1["Phone"] --- AP
        T1["Tablet"] --- AP
        AP --- RT["Router to Internet"]
    end
    subgraph ADHOC["Ad hoc mode - MANET"]
        N1["Node A"] --- N2["Node B"]
        N2 --- N3["Node C"]
        N3 --- N4["Node D"]
        N2 --- N5["Node E"]
        N5 --- N4
    end
```

Infrastructure mode routes everything through the AP; in ad hoc mode nodes talk directly and relay for each other.

## 2. AODV route discovery

```mermaid
sequenceDiagram
    participant S as Source A
    participant B as Node B
    participant C as Node C
    participant D as Destination D
    S->>B: RREQ broadcast, dest D, hop 1
    B->>C: RREQ rebroadcast, hop 2, reverse route to A stored
    C->>D: RREQ rebroadcast, hop 3
    D-->>C: RREP unicast along reverse path
    C-->>B: RREP, forward route to D stored
    B-->>S: RREP, route A-B-C-D ready
    S->>D: Data packets via B and C
    Note over C,D: Link C to D breaks
    C-->>S: RERR, route invalid, rediscover
```

Routes are created only on demand; RERR triggers a new discovery when nodes move.

## 3. Routing protocol classification

```mermaid
flowchart TD
    R["MANET routing protocols"] --> P["Proactive - table driven"]
    R --> RE["Reactive - on demand"]
    R --> H["Hybrid"]
    P --> DSDV["DSDV"]
    P --> OLSR["OLSR"]
    RE --> AODV["AODV"]
    RE --> DSR["DSR"]
    H --> ZRP["ZRP"]
```

Proactive keeps routes ready at the cost of overhead; reactive saves overhead at the cost of discovery delay.
