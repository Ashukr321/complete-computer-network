# Network Performance Metrics — Diagrams

## 1. Components of nodal delay

```mermaid
flowchart LR
    A["Packet arrives at router"] --> P["Processing delay (header check, lookup)"]
    P --> Q["Queuing delay (wait in output buffer)"]
    Q --> T["Transmission delay L/R (push bits onto link)"]
    T --> D["Propagation delay d/s (travel to next node)"]
    D --> N["Next router"]
```

Total nodal delay is the sum of all four; transmission depends on size and rate, propagation on distance.

## 2. Stop-and-wait timeline and efficiency

```text
Sender                                   Receiver
  |--- Tt (first bit to last bit) ---\
  |                                    \  Tp
  |                                     \---> frame fully received
  |                                      /
  |                                    /  Tp (ACK, Tt of ACK ignored)
  |<----------------------------------/
  |
  |<---------- cycle = Tt + 2Tp ------------>|

  Efficiency = Tt / (Tt + 2Tp) = 1 / (1 + 2a),  a = Tp / Tt
  Example: Tt = 1 ms, Tp = 20 ms -> a = 20 -> 1/41 = 2.44%
  Window needed for 100%: W >= 1 + 2a = 41 frames
```

The link sits idle while waiting for the ACK; pipelining (sliding window) fills that idle time.

## 3. Store-and-forward vs pipelined packets

```text
Message M = 1 Mb, 3 links of 2 Mbps, L/R per link for whole message = 0.5 s

One big packet:
Link1 [======0.5s======]
Link2                   [======0.5s======]
Link3                                     [======0.5s======]   total 1.5 s

1000 small packets (0.5 ms each), pipelined:
Link1 [p1][p2][p3] ... [p1000]
Link2     [p1][p2][p3] ... [p1000]
Link3         [p1][p2][p3] ... [p1000]   total (3 + 1000 - 1) x 0.5 ms = 0.501 s
```

Splitting a message into packets lets links work in parallel, approaching a single link's transfer time.

## 4. Queuing delay vs traffic intensity

```mermaid
flowchart LR
    R1["rho near 0: little queuing"] --> R2["rho = 0.5: moderate"]
    R2 --> R3["rho = 0.8: delay rising fast (M/M/1: 5x service time)"]
    R3 --> R4["rho near 1: very large delay"]
    R4 --> R5["rho over 1: queue grows without bound, drops"]
```

Average delay in an M/M/1 queue is (1/μ)/(1 − ρ), so it grows nonlinearly as ρ = Lλ/R approaches 1.

## 5. Circuit vs packet switching timing

```mermaid
sequenceDiagram
    participant A as Host A
    participant S as Switch
    participant B as Host B
    Note over A,B: Circuit switching
    A->>B: Setup request
    B->>A: Setup confirm
    A->>B: Data flows at reserved rate, no queuing
    A->>B: Teardown
    Note over A,B: Packet switching
    A->>S: Packet 1 (store and forward)
    S->>B: Packet 1
    A->>S: Packet 2
    S->>B: Packet 2
```

Circuit switching pays a setup delay then gets constant delay; packet switching starts immediately but each hop adds transmission and queuing delay.
