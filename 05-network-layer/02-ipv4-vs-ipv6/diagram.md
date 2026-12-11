# IPv4 vs IPv6 — Diagrams

## 1. IPv4 header (20 bytes without options)

```text
 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+-------+-------+---------------+-------------------------------+
|Version|  IHL  |  DSCP   | ECN |         Total Length          |
+-------+-------+---------------+-----+-------------------------+
|         Identification        |Flags|    Fragment Offset      |
+---------------+---------------+-----+-------------------------+
|  Time To Live |   Protocol    |        Header Checksum        |
+---------------+---------------+-------------------------------+
|                    Source Address (32 bits)                   |
+---------------------------------------------------------------+
|                 Destination Address (32 bits)                 |
+---------------------------------------------------------------+
|                Options (0-40 bytes) + Padding                 |
+---------------------------------------------------------------+
 Header: 20-60 bytes. Flags = reserved, DF, MF.
```

## 2. IPv6 header (40 bytes fixed)

```text
 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+-------+---------------+---------------------------------------+
|Version| Traffic Class |             Flow Label (20)           |
+-------+---------------+-------+---------------+---------------+
|        Payload Length         |  Next Header  |   Hop Limit   |
+-------------------------------+---------------+---------------+
|                                                               |
+                Source Address (128 bits)                      +
|                                                               |
+---------------------------------------------------------------+
|                                                               |
+              Destination Address (128 bits)                   +
|                                                               |
+---------------------------------------------------------------+
 Removed vs IPv4: IHL, Identification, Flags, Fragment Offset,
 Header Checksum, Options (moved to extension headers).
 Renamed: TTL -> Hop Limit, Protocol -> Next Header, ToS -> Traffic Class.

 Extension header chain:
 [IPv6 hdr NH=0] -> [Hop-by-Hop NH=43] -> [Routing NH=44] -> [Fragment NH=6] -> [TCP]
```

## 3. SLAAC

```mermaid
sequenceDiagram
    participant H as Host
    participant R as Router
    Note over H: Create link-local fe80 address from interface ID
    H->>H: DAD, Neighbor Solicitation for own address
    H->>R: Router Solicitation to ff02::2
    R-->>H: Router Advertisement, prefix 2001:db8:1::/64, M and O flags
    Note over H: Global address = prefix + interface ID, run DAD again
    Note over H: Default gateway = router link-local address
```
No server keeps state; the router only advertises the prefix.

## 4. Transition mechanisms

```mermaid
flowchart LR
    subgraph DS["Dual stack"]
        H1["Host with IPv4 and IPv6"] --> R1["Router with IPv4 and IPv6"]
    end
    subgraph TUN["Tunneling 6in4"]
        A6["IPv6 island A"] --> E1["Tunnel endpoint"] -->|"IPv6 inside IPv4, protocol 41"| E2["Tunnel endpoint"] --> B6["IPv6 island B"]
    end
    subgraph XL["NAT64 with DNS64"]
        C6["IPv6-only client"] -->|"64:ff9b::/96 address"| N["NAT64 gateway"] -->|"IPv4"| S4["IPv4-only server"]
    end
```
Dual stack runs both, tunnels carry IPv6 over IPv4, and NAT64 translates between them.
