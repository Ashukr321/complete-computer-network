# Network Topology — Diagrams

## 1. Bus topology

```mermaid
flowchart LR
    T1["Terminator"] --- J1(("tap")) --- J2(("tap")) --- J3(("tap")) --- J4(("tap")) --- T2["Terminator"]
    J1 --- A["PC A"]
    J2 --- B["PC B"]
    J3 --- C["PC C"]
    J4 --- D["PC D"]
```

All nodes share one backbone; a break anywhere on it takes the network down.

## 2. Star topology

```mermaid
flowchart TB
    SW["Switch / Hub"]
    SW --- A["PC A"]
    SW --- B["PC B"]
    SW --- C["PC C"]
    SW --- D["Printer"]
    SW --- E["Server"]
```

Each node has its own link to the central device.

## 3. Ring topology

```mermaid
flowchart LR
    A["Node A"] --> B["Node B"]
    B --> C["Node C"]
    C --> D["Node D"]
    D --> A
```

Data (and the token) circulates in one direction; each node repeats the signal.

## 4. Full mesh topology (n = 4, links = 6)

```mermaid
flowchart LR
    A["A"] --- B["B"]
    A --- C["C"]
    A --- D["D"]
    B --- C
    B --- D
    C --- D
```

Every node links to every other node: 4 x 3 / 2 = 6 links.

## 5. Tree topology

```mermaid
flowchart TB
    R["Core switch (root)"] --> D1["Distribution switch 1"]
    R --> D2["Distribution switch 2"]
    D1 --> A1["Access switch"]
    D1 --> A2["Access switch"]
    D2 --> A3["Access switch"]
    A1 --> P1["PC"]
    A1 --> P2["PC"]
    A2 --> P3["PC"]
    A3 --> P4["PC"]
```

A hierarchy of stars; failure of an upper node isolates its whole branch.

## 6. Hybrid topology (star LANs joined by a ring backbone)

```mermaid
flowchart LR
    R1["Router 1"] --- R2["Router 2"]
    R2 --- R3["Router 3"]
    R3 --- R1
    R1 --- S1["Switch"]
    S1 --- P1["PC"]
    S1 --- P2["PC"]
    R2 --- S2["Switch"]
    S2 --- P3["PC"]
    R3 --- S3["Switch"]
    S3 --- P4["PC"]
```

Star segments at each site connected through a ring/mesh backbone.

## Physical star, logical ring (Token Ring with MAU)

```text
            +-----------+
   A ------>|           |------> B
            |    MAU    |
   D <------|  (inside: |<------ C
            |  A->B->C->D->A)
            +-----------+

Wiring looks like a star (all cables go to the MAU),
but the token travels A -> B -> C -> D -> A (logical ring).
```
