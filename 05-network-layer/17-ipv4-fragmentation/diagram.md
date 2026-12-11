# IPv4 Fragmentation — Diagrams

## 1. Fragmenting a 4000-byte datagram over MTU 1500

```mermaid
flowchart LR
    O["Original: 4000 bytes, ID 777, data 3980"] --> R["Router: next link MTU 1500"]
    R --> F1["Frag 1: len 1500, offset 0, MF 1"]
    R --> F2["Frag 2: len 1500, offset 185, MF 1"]
    R --> F3["Frag 3: len 1040, offset 370, MF 0"]
    F1 --> D["Destination reassembles by ID 777"]
    F2 --> D
    F3 --> D
```

Each fragment carries 1480, 1480 and 1020 data bytes; only the destination rebuilds the datagram.

## 2. Router decision for an oversized packet

```mermaid
flowchart TD
    P["Packet arrives, Total Length bigger than next-hop MTU"] --> V{"IPv4 or IPv6?"}
    V -->|"IPv6"| X6["Drop and send ICMPv6 Packet Too Big"]
    V -->|"IPv4"| DF{"DF bit set?"}
    DF -->|"Yes"| X4["Drop and send ICMP Type 3 Code 4 with next-hop MTU"]
    DF -->|"No"| FR["Fragment: data in multiples of 8, copy ID, set MF and offset, recompute checksum"]
    FR --> FW["Forward fragments"]
```

## 3. Path MTU Discovery and the black hole

```mermaid
sequenceDiagram
    participant S as Server
    participant FW as Firewall
    participant R as ISPRouter
    participant C as Client
    S->>R: 1500-byte packet, DF set
    Note over R: Next hop MTU 1492
    R->>FW: ICMP Type 3 Code 4, MTU 1492
    alt ICMP allowed
        FW->>S: ICMP delivered
        S->>C: Resend as 1492-byte packets
    else ICMP blocked
        Note over FW: ICMP dropped
        Note over S,C: Server keeps sending 1500 bytes, connection hangs
    end
```

## IPv4 header fields used in fragmentation

```text
 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+-------+-------+---------------+-------------------------------+
|Version|  IHL  |    DSCP/ECN   |    Total Length (16) *        |
+-------+-------+---------------+-----+-------------------------+
|      Identification (16) *    |0|D|M|  Fragment Offset (13) * |
|                               | |F|F|  in 8-byte units        |
+---------------+---------------+-----+-------------------------+
|      TTL      |   Protocol    |   Header Checksum (16) *      |
+---------------+---------------+-------------------------------+
|                    Source Address (32)                        |
+---------------------------------------------------------------+
|                 Destination Address (32)                      |
+---------------------------------------------------------------+
 * = changed or used per fragment

Byte layout of the 3980-byte payload (example 1):

 0            1480           2960          3980
 |-- Frag 1 ---|-- Frag 2 ---|-- Frag 3 ---|
   off 0 MF=1    off 185 MF=1  off 370 MF=0

Re-fragmenting Frag 2 over MTU 576 (552 data each):

 1480        2032        2584       2960
 |--- 2a ----|--- 2b ----|-- 2c ---|
   off 185     off 254     off 323   (all MF=1)
```
