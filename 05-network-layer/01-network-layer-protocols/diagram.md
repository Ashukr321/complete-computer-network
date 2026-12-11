# Network Layer Protocols — Diagrams

## 1. Protocol landscape of the network layer

```mermaid
flowchart TD
    NL["Network layer"] --> ADDR["Addressing and delivery"]
    NL --> SUP["Support protocols"]
    NL --> RT["Routing protocols"]
    NL --> SEC["Security"]
    ADDR --> IPv4["IPv4"]
    ADDR --> IPv6["IPv6"]
    SUP --> ICMP["ICMP and ICMPv6"]
    SUP --> IGMP["IGMP and MLD"]
    SUP --> ARP["ARP and NDP (L2 L3 boundary)"]
    SEC --> IPSEC["IPsec - AH and ESP"]
    RT --> IGP["IGP - inside an AS"]
    RT --> EGP["EGP - between ASes"]
    IGP --> RIP["RIP - distance vector"]
    IGP --> OSPF["OSPF - link state"]
    IGP --> EIGRP["EIGRP - advanced distance vector"]
    EGP --> BGP["BGP - path vector"]
```

Overview of the protocols grouped by role.

## 2. Router forwarding decision

```mermaid
flowchart TD
    A["Packet arrives on interface"] --> B{"Header checksum OK?"}
    B -- "No" --> X["Drop"]
    B -- "Yes" --> C["Decrement TTL"]
    C --> D{"TTL equals 0?"}
    D -- "Yes" --> E["Drop and send ICMP Time Exceeded"]
    D -- "No" --> F["Longest prefix match in FIB"]
    F --> G{"Route found?"}
    G -- "No" --> H["Drop and send ICMP Destination Unreachable"]
    G -- "Yes" --> I{"Packet larger than egress MTU?"}
    I -- "No" --> K["Resolve next hop MAC via ARP and forward"]
    I -- "Yes, DF set" --> J["Drop and send ICMP Fragmentation Needed"]
    I -- "Yes, DF clear" --> L["Fragment then forward"]
```

The data-plane steps an IPv4 router performs for each packet.

## 3. Routing across autonomous systems

```mermaid
flowchart LR
    subgraph AS1["AS 64500 - ISP A (OSPF inside)"]
        R1["Router R1"] --- R2["Border router B1"]
    end
    subgraph AS2["AS 64510 - ISP B (IS-IS inside)"]
        R3["Border router B2"] --- R4["Router R4"]
    end
    R2 <-->|"eBGP over TCP 179"| R3
```

IGPs compute paths inside each AS; eBGP exchanges reachability and policy between them.

```text
IPv4 header (20 bytes without options)
 0               8               16              24             31
+-------+-------+---------------+-------------------------------+
|Version|  IHL  |   DSCP/ECN    |         Total Length          |
+-------+-------+---------------+-----+-------------------------+
|        Identification         |Flags|    Fragment Offset      |
+---------------+---------------+-----+-------------------------+
|      TTL      |   Protocol    |        Header Checksum        |
+---------------+---------------+-------------------------------+
|                       Source IP Address                       |
+---------------------------------------------------------------+
|                    Destination IP Address                     |
+---------------------------------------------------------------+
|                    Options (if IHL > 5)                       |
+---------------------------------------------------------------+
```
