# Loopback Address — Diagrams

## 1. Loopback path inside the host

```mermaid
flowchart TD
    A["Client app (browser)"] -->|"connect to 127.0.0.1:3000"| T["TCP/UDP layer"]
    T --> I["IP layer - route lookup: 127.0.0.0/8 via lo"]
    I --> L["Loopback interface lo (software only)"]
    L -->|"looped back as received packet"| I2["IP layer (receive path)"]
    I2 --> T2["TCP layer"]
    T2 --> S["Server app listening on port 3000"]
    I -.->|"never used"| N["Physical NIC and network"]
```

The packet turns around at the virtual `lo` interface; the NIC and the wire are never touched.

## 2. Binding to 127.0.0.1 vs 0.0.0.0

```mermaid
flowchart LR
    subgraph Host["Host 192.168.1.25"]
        S1["Service A bound to 127.0.0.1:5432"]
        S2["Service B bound to 0.0.0.0:8080"]
    end
    L["Local process"] -->|"OK"| S1
    L -->|"OK"| S2
    R["Remote machine on LAN"] -->|"Refused"| S1
    R -->|"OK via 192.168.1.25:8080"| S2
```

Binding to loopback keeps a service private to the host; 0.0.0.0 listens on every interface.

## 3. Name resolution for localhost

```mermaid
sequenceDiagram
    participant App
    participant Resolver as OSResolver
    participant Hosts as HostsFile
    participant Stack as TCPIPStack
    App->>Resolver: resolve localhost
    Resolver->>Hosts: lookup
    Hosts-->>Resolver: 127.0.0.1 and ::1
    Resolver-->>App: addresses (no DNS query sent)
    App->>Stack: connect to ::1 or 127.0.0.1
    Stack-->>App: delivered via loopback interface
```

## Address layout

```text
IPv4 loopback block 127.0.0.0/8
+----------+--------------------------------------+
| 01111111 |  any 24 bits (host part)             |
|   127    |  .0.0.0  ...  .255.255.255           |
+----------+--------------------------------------+
 network      127.0.0.1 is the conventional address

IPv6 loopback ::1/128
0000:0000:0000:0000:0000:0000:0000:0001
(only one address, no range)
```
