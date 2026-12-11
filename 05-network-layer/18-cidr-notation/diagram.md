# CIDR Notation — Diagrams

## 1. Route aggregation of four /24s into a /22

```mermaid
flowchart LR
    N4["10.1.4.0/24"] --> AG["10.1.4.0/22 (one route)"]
    N5["10.1.5.0/24"] --> AG
    N6["10.1.6.0/24"] --> AG
    N7["10.1.7.0/24"] --> AG
    AG --> NET["Advertised to Internet via BGP"]
```

The four networks share the first 22 bits, so one prefix replaces four routing entries.

## 2. Longest prefix match decision

```mermaid
flowchart TD
    P["Destination 10.1.5.70"] --> M["Find all matching prefixes"]
    M --> L1["0.0.0.0/0 to ISP"]
    M --> L2["10.0.0.0/8 to R1"]
    M --> L3["10.1.0.0/16 to R2"]
    M --> L4["10.1.4.0/22 to R3"]
    M --> L5["10.1.5.0/24 to R4"]
    M --> L6["10.1.5.64/26 to R5"]
    L6 --> W["Longest prefix /26 wins: forward to R5"]
```

All six prefixes contain 10.1.5.70; the most specific one decides the next hop.

## 3. CIDR planning in an AWS VPC

```mermaid
flowchart TD
    V["VPC 10.0.0.0/16 (65,536 addresses)"] --> A1["Public subnet 10.0.1.0/24, AZ-a, 251 usable"]
    V --> A2["Private subnet 10.0.2.0/24, AZ-a, 251 usable"]
    V --> B1["Public subnet 10.0.11.0/24, AZ-b"]
    V --> B2["Private subnet 10.0.12.0/24, AZ-b"]
    A1 --> IGW["Route 0.0.0.0/0 to Internet Gateway"]
    A2 --> NAT["Route 0.0.0.0/0 to NAT Gateway"]
```

## Binary view of /26 and aggregation

```text
172.16.45.130/26

 Address : 10101100.00010000.00101101.10|000010   172.16.45.130
 Mask    : 11111111.11111111.11111111.11|000000   255.255.255.192
 AND     : 10101100.00010000.00101101.10|000000   172.16.45.128  network
 OR wild : 10101100.00010000.00101101.10|111111   172.16.45.191  broadcast
           <-------- 26 network bits ------>|<-6 host bits->

 4th octet blocks of 64:
 |   0 - 63   |  64 - 127  | 128 - 191  | 192 - 255  |
                             ^ 130 lives here

Aggregation check (3rd octet):

 10.1.4.0  -> 00000100.  \
 10.1.5.0  -> 00000101.   |  first 6 bits equal -> 16 + 6 = /22
 10.1.6.0  -> 00000110.   |  10.1.4.0/22
 10.1.7.0  -> 00000111.  /

 10.1.2.0  -> 00000010   starts at 2, not a multiple of 4
 10.1.5.0  -> 00000101   -> not one /22, use 10.1.2.0/23 + 10.1.4.0/23
```
