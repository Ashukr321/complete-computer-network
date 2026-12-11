# Pipelining — Diagrams

## 1. Stop-and-Wait timeline

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Packet 0
    R-->>S: ACK 0
    Note over S: Idle for one RTT per packet
    S->>R: Packet 1
    R-->>S: ACK 1
    S->>R: Packet 2
    R-->>S: ACK 2
```

Only one packet is in flight; utilization is (L/R) / (RTT + L/R).

## 2. Pipelined timeline (window N = 3)

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Packet 0
    S->>R: Packet 1
    S->>R: Packet 2
    R-->>S: ACK 0
    S->>R: Packet 3
    R-->>S: ACK 1
    S->>R: Packet 4
    R-->>S: ACK 2
    S->>R: Packet 5
```

Three packets are sent back-to-back; each ACK slides the window and releases one more packet.

## 3. HTTP/1.1 pipelining vs HTTP/2 multiplexing

```mermaid
flowchart LR
    subgraph H1["HTTP/1.1 pipelining"]
        A1["GET a, GET b, GET c sent together"] --> B1["Responses must return a then b then c"]
        B1 --> C1["Slow a blocks b and c: HOL blocking"]
    end
    subgraph H2["HTTP/2 multiplexing"]
        A2["Streams 1, 3, 5 on one connection"] --> B2["Frames interleaved in any order"]
        B2 --> C2["Slow stream does not block others"]
    end
```

HTTP/2 fixes application-level head-of-line blocking; TCP packet loss can still stall all streams, which HTTP/3 over QUIC addresses.

## Sliding window view

```text
Sequence numbers at the sender (window N = 4)

  +---+---+---+---+---+---+---+---+---+---+
  | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
  +---+---+---+---+---+---+---+---+---+---+
  |<- ACKed ->|<---- window N=4 --->|
              base         nextseq
  0,1,2 : sent and acknowledged
  3,4   : sent, not yet acknowledged
  5,6   : usable, not yet sent
  7..   : not usable until window slides
```
