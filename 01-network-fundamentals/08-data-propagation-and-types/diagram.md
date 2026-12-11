# Data Propagation and Its Types — Diagrams

## 1. The four nodal delays at a router

```mermaid
flowchart LR
    A["Packet arrives at router"] --> B["Processing delay: header check, lookup"]
    B --> C["Queuing delay: waits in output buffer"]
    C --> D["Transmission delay: L divided by R"]
    D --> E["Propagation delay: distance divided by speed"]
    E --> F["Next router or host"]
```

Total nodal delay is the sum of the four; transmission depends on bandwidth, propagation on distance.

## 2. Unicast, broadcast, multicast, anycast

```mermaid
flowchart TB
    subgraph U["Unicast 1 to 1"]
        U1["Sender"] --> U2["Host A"]
    end
    subgraph B["Broadcast 1 to all"]
        B1["Sender"] --> B2["Host A"]
        B1 --> B3["Host B"]
        B1 --> B4["Host C"]
    end
    subgraph M["Multicast 1 to group"]
        M1["Sender"] --> M2["Group member A"]
        M1 --> M3["Group member C"]
        M4["Non-member B"]
    end
    subgraph AN["Anycast 1 to nearest"]
        A1["Client"] --> A2["Nearest server with shared IP"]
        A3["Farther server with same IP"]
    end
```

Anycast picks one receiver by routing distance; multicast delivers only to subscribed hosts.

## 3. Transmission modes

```mermaid
flowchart LR
    subgraph S["Simplex"]
        S1["Sender"] --> S2["Receiver"]
    end
    subgraph H["Half-duplex"]
        H1["Station A"] -. "A then B, not together" .-> H2["Station B"]
        H2 -.-> H1
    end
    subgraph F["Full-duplex"]
        F1["Station A"] --> F2["Station B"]
        F2 --> F1
    end
```

Half-duplex alternates direction; full-duplex sends both ways simultaneously.

## Timeline: transmission vs propagation delay

```text
Sender                                                  Receiver
  |  first bit leaves                                       |
  |=======>  (transmission: L/R, until last bit leaves)    |
  |        \                                                |
  |         \   propagation: d/s for each bit               |
  |          \______________________________________________> first bit arrives
  |                                                         |
  |   last bit arrives at  t = L/R + d/s                    |

Wave propagation (wireless)
   Sky wave:      Tx ~~~~> ionosphere ~~~~> Rx  (2-30 MHz, very long range)
   Ground wave:   Tx ~~~~ along Earth surface ~~~~> Rx  (below 2 MHz)
   Line of sight: Tx ---------------------------> Rx  (above 30 MHz, antennas must see each other)
```
