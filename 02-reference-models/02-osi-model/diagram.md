# OSI Model — Diagrams

## 1. The seven layers with PDUs

```mermaid
flowchart TB
    L7["7 Application - Data - HTTP, DNS, FTP"] --> L6["6 Presentation - Data - TLS, JPEG, ASCII"]
    L6 --> L5["5 Session - Data - RPC, NetBIOS"]
    L5 --> L4["4 Transport - Segment / Datagram - TCP, UDP"]
    L4 --> L3["3 Network - Packet - IP, ICMP, OSPF"]
    L3 --> L2["2 Data Link - Frame - Ethernet, Wi-Fi"]
    L2 --> L1["1 Physical - Bits - cables, signals"]
```

Data moves down the stack on the sender and up the stack on the receiver.

## 2. End-to-end path through a router

```mermaid
flowchart LR
    subgraph HostA["Host A"]
        A7["L7-L5"] --> A4["L4"] --> A3["L3"] --> A2["L2"] --> A1["L1"]
    end
    subgraph Router["Router"]
        R1["L1"] --> R2["L2"] --> R3["L3"] --> R2b["L2"] --> R1b["L1"]
    end
    subgraph HostB["Host B"]
        B1["L1"] --> B2["L2"] --> B3["L3"] --> B4["L4"] --> B7["L7-L5"]
    end
    A1 --> R1
    R1b --> B1
```

Routers process only up to Layer 3; Layers 4-7 are handled only by the end hosts.

## 3. Encapsulation sequence

```mermaid
sequenceDiagram
    participant App as Application L7
    participant TL as Transport L4
    participant NL as Network L3
    participant DL as Data Link L2
    participant PL as Physical L1
    App->>TL: Data
    TL->>NL: Segment = TCP header + Data
    NL->>DL: Packet = IP header + Segment
    DL->>PL: Frame = MAC header + Packet + FCS
    PL-->>PL: Bits on the wire
```

Each layer wraps the PDU from the layer above with its own header.

## Encapsulation layout (ASCII)

```text
L7-L5                                   [          DATA          ]
L4 Segment                  [TCP/UDP hdr][          DATA          ]
L3 Packet           [IP hdr][TCP/UDP hdr][          DATA          ]
L2 Frame   [Eth hdr][IP hdr][TCP/UDP hdr][          DATA          ][FCS]
L1         0101100101011101010101010100101010101010101010101010100101...

Eth hdr = Dest MAC (6B) + Src MAC (6B) + EtherType (2B)   FCS = 4B CRC-32
IP hdr  = 20 B minimum (IPv4)      TCP hdr = 20 B minimum   UDP hdr = 8 B
```
