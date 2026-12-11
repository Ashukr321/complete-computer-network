# Classes of IP Addressing — Diagrams

## 1. Determining the class from leading bits

```mermaid
flowchart TD
    S["Read first bit(s) of IPv4 address"] --> B1{"First bit 0?"}
    B1 -->|"Yes"| A["Class A: 0-127, mask /8"]
    B1 -->|"No"| B2{"Second bit 0?"}
    B2 -->|"Yes, prefix 10"| B["Class B: 128-191, mask /16"]
    B2 -->|"No"| B3{"Third bit 0?"}
    B3 -->|"Yes, prefix 110"| C["Class C: 192-223, mask /24"]
    B3 -->|"No"| B4{"Fourth bit 0?"}
    B4 -->|"Yes, prefix 1110"| D["Class D: 224-239, multicast"]
    B4 -->|"No, prefix 1111"| E["Class E: 240-255, reserved"]
```

## 2. From classful to classless

```mermaid
flowchart LR
    CL["Classful (1981): fixed /8 /16 /24"] --> P["Problems: waste, class B exhaustion, big routing tables"]
    P --> CIDR["CIDR (1993): any prefix length"]
    CIDR --> V["VLSM: right-sized subnets"]
    CIDR --> AG["Aggregation: many prefixes as one route"]
```

CIDR removed the link between first-octet value and mask.

## Bit layouts

```text
Bit:      0        8        16       24      31
Class A  |0| net (7) |        host (24)         |
Class B  |1|0| network (14)     |  host (16)    |
Class C  |1|1|0|   network (21)        |host (8)|
Class D  |1|1|1|0|   multicast group (28)       |
Class E  |1|1|1|1|   reserved (28)              |

Example: 172.20.15.4
172 = 1010 1100 -> starts with "10" -> Class B
Network: 172.20 | Host: 15.4
Network ID 172.20.0.0, Broadcast 172.20.255.255
```
