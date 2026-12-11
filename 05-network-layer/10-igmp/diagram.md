# IGMP (Internet Group Management Protocol) — Diagrams

## 1. Where IGMP and PIM operate

```mermaid
flowchart LR
    SRC["Multicast source - IPTV server"] --> R1["Router - PIM"]
    R1 -->|"PIM join and tree"| R2["Router - PIM"]
    R1 -->|"PIM join and tree"| R3["Router - PIM"]
    R2 --> SW["Switch with IGMP snooping"]
    SW -->|"IGMP report and stream"| H1["Host A - member 239.1.1.1"]
    SW -->|"IGMP report and stream"| H2["Host B - member 239.1.1.1"]
    SW -.->|"No stream, not a member"| H3["Host C"]
    R3 --> H4["Host D - member 239.1.1.1"]
```

IGMP runs only between hosts and their first-hop router; PIM builds the tree between routers.

## 2. IGMPv2 join, query and leave

```mermaid
sequenceDiagram
    participant H as Host
    participant SW as Switch with snooping
    participant R as Querier router
    H->>SW: Membership Report join 239.1.1.1
    SW->>R: Forward report, add host port to group
    R-->>H: Multicast stream for 239.1.1.1
    R->>SW: General Query to 224.0.0.1 every 125 s
    SW->>H: Query
    H->>SW: Membership Report 239.1.1.1
    H->>R: Leave Group to 224.0.0.2
    R->>H: Group-Specific Query 239.1.1.1
    Note over R: No report within timeout
    R--xH: Stop forwarding 239.1.1.1
```

IGMPv2's explicit leave and group-specific query let the router prune a group within seconds.

## 3. Multicast IP to MAC mapping

```text
Multicast IP:  239.1.1.1  = 11101111.00000001.00000001.00000001

  1110      | 1111 0       | 000 0001 0000 0001 0000 0001
  class D   | 5 bits lost  | low 23 bits (copied into MAC)
  (4 bits)  |              |

MAC:           01:00:5E | 0 | low 23 bits of IP
             = 01:00:5E:01:01:01

Because 5 bits are dropped, 32 different IP groups share one MAC address
(e.g. 224.1.1.1 and 239.1.1.1 both map to 01:00:5E:01:01:01).
```

The 25-bit fixed prefix 01:00:5E plus a zero bit leaves only 23 bits for the group, causing overlap.
