# Bandwidth vs Throughput — Diagrams

## 1. From bandwidth to goodput

```mermaid
flowchart TD
    A["Bandwidth: link capacity (e.g. 100 Mbps)"] --> B["minus congestion, loss, window and RTT limits"]
    B --> C["Throughput: actual delivered rate (e.g. 80 Mbps)"]
    C --> D["minus headers, ACKs, retransmissions"]
    D --> E["Goodput: useful application data (e.g. 75 Mbps)"]
```

Each stage is less than or equal to the previous one.

## 2. Bottleneck link limits end-to-end throughput

```mermaid
flowchart LR
    S["Server (10 Gbps NIC)"] -->|"10 Gbps"| R1["Data center router"]
    R1 -->|"1 Gbps"| R2["ISP backbone"]
    R2 -->|"100 Mbps (bottleneck)"| R3["Home router"]
    R3 -->|"Wi-Fi 300 Mbps"| C["Laptop"]
```

The path can never deliver more than its slowest hop, here 100 Mbps.

## 3. Window-limited TCP transfer (why RTT matters)

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Segments 1..N (full window, 64 KB)
    Note over S: Window exhausted - sender must wait
    R->>S: ACK (after RTT)
    S->>R: Next window of 64 KB
    R->>S: ACK (after RTT)
    Note over S,R: Throughput approx window divided by RTT
```

With a 64 KB window and 50 ms RTT, throughput is capped near 10.5 Mbps regardless of link bandwidth.

## 4. Pipe analogy and BDP

```text
          <-------------- RTT = 50 ms -------------->
         +-------------------------------------------+
Sender ==|  data in flight = Bandwidth x RTT (BDP)   |== Receiver
         +-------------------------------------------+
            ^ pipe width = bandwidth (100 Mbps)

BDP = 100,000,000 bit/s x 0.05 s = 5,000,000 bits = 625 KB
Window 64 KB  -> pipe ~10% full -> ~10.5 Mbps
Window 625 KB -> pipe full      -> ~100 Mbps (minus overhead)
```
