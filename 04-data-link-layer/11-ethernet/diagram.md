# Ethernet (IEEE 802.3) — Diagrams

## 1. Ethernet II frame, with and without an 802.1Q tag

```text
Untagged (Ethernet II):
+----------+-----+----------+---------+-----------+---------------+-----+
| Preamble | SFD | Dest MAC | Src MAC | EtherType | Data + Pad    | FCS |
|   7 B    | 1 B |   6 B    |   6 B   |    2 B    | 46 - 1500 B   | 4 B |
+----------+-----+----------+---------+-----------+---------------+-----+
                 |<-------------- frame: 64 - 1518 B --------------------->|

802.1Q tagged:
+----------+-----+----------+---------+--------+-----+-----------+--------------+-----+
| Preamble | SFD | Dest MAC | Src MAC | 0x8100 | TCI | EtherType | Data + Pad   | FCS |
|   7 B    | 1 B |   6 B    |   6 B   |  2 B   | 2 B |    2 B    | 42 - 1500 B  | 4 B |
+----------+-----+----------+---------+--------+-----+-----------+--------------+-----+
                                       TCI = PCP (3 bits) | DEI (1) | VID (12)
                 |<-------------- frame: 64 - 1522 B ----------------------------->|

On the wire each frame is followed by an inter-frame gap of 12 B (96 bit times).
```

The tag adds 4 bytes; the minimum data size drops to 42 B so the 64 B minimum still holds.

## 2. Interpreting the Type/Length field

```mermaid
flowchart TD
    F["Read 2-byte Type/Length field"] --> C1{"Value at most 1500 (0x05DC)?"}
    C1 -->|"yes"| L["IEEE 802.3 length - next comes LLC header DSAP, SSAP, control"]
    C1 -->|"no"| C2{"Value at least 1536 (0x0600)?"}
    C2 -->|"yes"| E["Ethernet II EtherType"]
    C2 -->|"no"| U["Undefined, discard"]
    E --> E1["0x0800 IPv4"]
    E --> E2["0x86DD IPv6"]
    E --> E3["0x0806 ARP"]
    E --> E4["0x8100 VLAN tag"]
```

Values 1501 to 1535 are never used, so the two interpretations cannot be confused.

## 3. Hub (shared, half-duplex) vs switch (full-duplex)

```mermaid
flowchart LR
    subgraph HUBNET["Hub: one collision domain, CSMA/CD"]
        H["Hub"] --- PA["PC A"]
        H --- PB["PC B"]
        H --- PC["PC C"]
    end
    subgraph SWNET["Switch: one collision domain per port, no CSMA/CD"]
        S["Switch with MAC table"] <--> PD["PC D (full duplex)"]
        S <--> PE["PC E (full duplex)"]
        S <--> PF["PC F (full duplex)"]
    end
```

A hub repeats every bit to every port, so stations must contend; a switch gives each port a dedicated full-duplex link, so collisions cannot happen.

## 4. Autonegotiation and duplex mismatch

```mermaid
sequenceDiagram
    participant A as NIC (auto)
    participant B as Switch port
    Note over A,B: Both ends autonegotiate
    A->>B: FLP burst - 1000 full, 100 full, 100 half
    B->>A: FLP burst - 1000 full, 100 full
    Note over A,B: Highest common mode is 1000 Mbps full duplex
    Note over A,B: Mismatch case - switch hard-coded 100 full, NIC auto
    B->>A: Plain 100 Mbps idle signal, no FLP
    Note over A: Parallel detection finds 100 Mbps but assumes half duplex
    Note over A,B: Result - late collisions and CRC errors, slow throughput
```

Autonegotiate on both ends, or hard-code both ends identically.

## 5. Manchester encoding at 10 Mbps

```text
Bit period = 100 ns at 10 Mbps, transition at 50 ns  ->  20 Mbaud

Bits:          1        0        1        1        0
Half-bits:    L  H  |  H  L  |  L  H  |  L  H  |  H  L
Mid-bit:        up      down      up       up      down
```

Each bit carries a mid-bit transition (0 = high to low, 1 = low to high), which gives clock recovery at the cost of doubling the signalling rate.
