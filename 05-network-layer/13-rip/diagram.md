# RIP (Routing Information Protocol) — Diagrams

## 1. Periodic distance-vector exchange

```mermaid
flowchart LR
    A["Router A: NetX 3 hops via B"] -- "Update every 30 s, UDP 520" --> B["Router B: NetX 2 hops via C"]
    B -- "Update every 30 s" --> A
    B -- "Update" --> C["Router C: NetX 1 hop direct"]
    C -- "Update" --> B
    C --- X["Network X"]
```

Each router adds 1 to the metrics it hears and keeps the lowest hop count per destination.

## 2. Count-to-infinity after a link failure

```mermaid
sequenceDiagram
    participant B as Router B
    participant C as Router C
    Note over C: Link to NetX fails
    B->>C: NetX 2 hops
    Note over C: Believes B, NetX = 3 via B
    C->>B: NetX 3 hops
    Note over B: NetX = 4 via C
    B->>C: NetX 4 hops
    Note over C: NetX = 5 via B
    Note over B,C: Continues until metric 16 = unreachable
```

Split horizon would stop B from advertising NetX back to C, preventing this two-router loop.

## 3. Route lifecycle with timers

```mermaid
stateDiagram-v2
    [*] --> Valid : update received
    Valid --> Valid : update within 180 s, timer reset
    Valid --> Invalid : no update for 180 s
    Invalid --> HoldDown : metric set to 16, hold-down starts
    HoldDown --> Valid : better route received after hold-down
    HoldDown --> Flushed : flush timer 240 s expires
    Flushed --> [*]
```

Cisco timers: invalid 180 s, hold-down 180 s, flush 240 s, all measured from the last valid update.

## RIPv2 packet format

```text
 0               8               16                              31
+---------------+---------------+-------------------------------+
|  Command (1/2)|  Version (2)  |        Unused (zero)          |
+---------------+---------------+-------------------------------+
|  Address Family Identifier    |          Route Tag            |  \
+-------------------------------+-------------------------------+   |
|                         IP Address                            |   |
+---------------------------------------------------------------+   | 20-byte RTE
|                         Subnet Mask                           |   | (up to 25)
+---------------------------------------------------------------+   |
|                         Next Hop                              |   |
+---------------------------------------------------------------+   |
|                         Metric (1-16)                         |  /
+---------------------------------------------------------------+
Carried in: IP header | UDP header (src/dst port 520) | RIP message
```
