# Switch vs Bridge — Diagrams

## 1. Frame-handling decision in a switch or bridge

```mermaid
flowchart TD
    A["Frame arrives on port P"] --> B["Learn: store source MAC against port P"]
    B --> C{"Destination MAC broadcast, multicast or unknown?"}
    C -->|"Yes"| D["Flood out all ports except P (same VLAN)"]
    C -->|"No, known"| E{"Destination port same as P?"}
    E -->|"Yes"| F["Filter: drop the frame"]
    E -->|"No"| G["Forward only out the destination port"]
```

Learning uses the source address; the forwarding decision uses the destination address.

## 2. Bridge vs switch topology

```mermaid
flowchart LR
    subgraph SEG1["Segment 1 (shared hub)"]
        H1["PC 1"]
        H2["PC 2"]
    end
    subgraph SEG2["Segment 2 (shared hub)"]
        H3["PC 3"]
        H4["PC 4"]
    end
    H1 --- BR["Bridge (2 ports)"]
    H2 --- BR
    BR --- H3
    BR --- H4

    SW["Switch (24 ports)"] --- P1["PC A"]
    SW --- P2["PC B"]
    SW --- P3["PC C"]
    SW --- P4["Server"]
```

The bridge creates 2 collision domains; the switch creates one per port.

## 3. Learning and flooding sequence

```mermaid
sequenceDiagram
    participant A as PCA
    participant SW as Switch
    participant B as PCB
    participant C as PCC
    A->>SW: Frame to MAC B (port 1)
    Note over SW: Learn MAC A on port 1, MAC B unknown
    SW->>B: Flood
    SW->>C: Flood (PCC ignores it)
    B->>SW: Reply to MAC A (port 5)
    Note over SW: Learn MAC B on port 5
    SW->>A: Forward only to port 1
```

After one exchange, both MACs are in the table and flooding stops for this pair.

## 4. Switching methods: how much of the frame is read

```text
Ethernet frame:
+----------+-----+---------+---------+------+-------------------+-----+
| Preamble | SFD | Dst MAC | Src MAC | Type | Payload 46-1500 B | FCS |
| 7 B      | 1 B | 6 B     | 6 B     | 2 B  |                   | 4 B |
+----------+-----+---------+---------+------+-------------------+-----+
                 |<-6 B->|
                 Cut-through: forward after destination MAC
                 |<--------- first 64 bytes --------->|
                 Fragment-free: forward after 64 bytes
                 |<-------------------- whole frame + FCS check ---------->|
                 Store-and-forward
```

## 5. Collision and broadcast domains

```text
          [ Router ]                       2 broadcast domains (one per router interface)
          /        \
   [ Switch A ]   [ Hub ]
   | | | |         | | |
   PCs (4)         PCs (3)

Switch A: 4 collision domains (one per port) + uplink
Hub:      1 collision domain shared by all 3 PCs
```
