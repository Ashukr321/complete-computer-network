# Link State Routing — Diagrams

## 1. Example topology for the Dijkstra walk-through

```mermaid
flowchart LR
    A["Router A"] ---|"2"| B["Router B"]
    A ---|"5"| C["Router C"]
    B ---|"1"| C
    B ---|"4"| D["Router D"]
    C ---|"2"| D
    C ---|"6"| E["Router E"]
    D ---|"1"| E
    D ---|"7"| F["Router F"]
    E ---|"3"| F
```

Source A. Final costs: B 2, C 3, D 5, E 6, F 9, all via next hop B.

## 2. Resulting shortest-path tree rooted at A

```mermaid
flowchart TD
    A["A (0)"] -->|"2"| B["B (2)"]
    B -->|"1"| C["C (3)"]
    C -->|"2"| D["D (5)"]
    D -->|"1"| E["E (6)"]
    E -->|"3"| F["F (9)"]
```

Unused links (A-C, B-D, C-E, D-F) stay in the LSDB as backups; SPF picks them if the tree breaks.

## 3. Link state process inside one router

```mermaid
flowchart TD
    H["Send and receive Hellos (10 s)"] --> N["Neighbour adjacency reaches Full"]
    N --> L["Originate own LSA: links, costs, seq number, age"]
    L --> FL["Reliable flooding to all routers in the area"]
    FL --> DB["Identical LSDB on every router"]
    DB --> S["Run Dijkstra SPF with self as root"]
    S --> RT["Install next hops in routing table"]
    RT --> W{"Topology change?"}
    W -->|"Yes: new LSA with higher seq"| FL
    W -->|"No"| R["Refresh LSAs every 30 min"]
```

## 4. Flooding with sequence numbers

```mermaid
sequenceDiagram
    participant R1 as Router1
    participant R2 as Router2
    participant R3 as Router3
    Note over R1: Link R1-X goes down
    R1->>R2: LSU Router LSA seq 0x80000006
    R2->>R1: LSAck
    R2->>R3: LSU Router LSA seq 0x80000006
    R3->>R2: LSAck
    Note over R3: Newer seq, install and run SPF
    R3->>R2: Same LSA arrives via another path
    Note over R2: Same seq already stored, ack and do not reflood
```

## OSPF areas and DR/BDR

```text
              +-------------- Area 0 (backbone) --------------+
              |                                               |
              |   [ABR1]--------[Core]--------[ABR2]  [ASBR]--+--> Internet (Type 5)
              +-----|-------------------------------|---------+
                    |                               |
           +---- Area 1 ----+              +---- Area 2 ----+
           |  R-a   R-b     |              |  R-c   R-d     |
           +----------------+              +----------------+
           ABR sends Type 3 summaries between areas

  Broadcast segment, 5 routers:
  without DR: 5*4/2 = 10 adjacencies
  with DR/BDR:  DR <-> each of 3 DROTHERs, BDR <-> each of 3, DR <-> BDR = 7

     DROTHER1   DROTHER2   DROTHER3
          \        |        /
           +----[ switch ]--+
           |               |
          DR              BDR
  DROTHERs send to 224.0.0.6, DR replies to 224.0.0.5
```
