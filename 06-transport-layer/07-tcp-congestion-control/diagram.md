# TCP Congestion Control — Diagrams

## 1. cwnd over time: Reno vs Tahoe (worked trace)

```mermaid
xychart-beta
    title "cwnd (MSS) per round, ssthresh 16, timeout round 9, 3 dup ACKs round 18"
    x-axis "Transmission round" [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]
    y-axis "cwnd (MSS)" 0 --> 22
    line [1, 2, 4, 8, 16, 17, 18, 19, 20, 1, 2, 4, 8, 10, 11, 12, 13, 14, 7, 8, 9]
    line [1, 2, 4, 8, 16, 17, 18, 19, 20, 1, 2, 4, 8, 10, 11, 12, 13, 14, 1, 2, 4]
```

First line is Reno, second is Tahoe. They are identical until round 18: on 3 dup ACKs Reno halves to 7 and continues linearly, while Tahoe falls back to 1 and slow-starts.

## 2. Reno / NewReno state machine (RFC 5681)

```mermaid
stateDiagram-v2
    [*] --> SlowStart
    SlowStart --> SlowStart: new ACK, cwnd plus 1 MSS
    SlowStart --> CongestionAvoidance: cwnd reaches ssthresh
    CongestionAvoidance --> CongestionAvoidance: new ACK, cwnd plus MSS x MSS / cwnd
    SlowStart --> FastRecovery: 3 dup ACKs, ssthresh = cwnd/2, cwnd = ssthresh + 3
    CongestionAvoidance --> FastRecovery: 3 dup ACKs, ssthresh = cwnd/2, cwnd = ssthresh + 3
    FastRecovery --> FastRecovery: dup ACK, cwnd plus 1 MSS
    FastRecovery --> CongestionAvoidance: new ACK, cwnd = ssthresh
    SlowStart --> SlowStart: timeout, ssthresh = cwnd/2, cwnd = 1
    CongestionAvoidance --> SlowStart: timeout, ssthresh = cwnd/2, cwnd = 1
    FastRecovery --> SlowStart: timeout, ssthresh = cwnd/2, cwnd = 1
```

A timeout always means slow start from 1 MSS; 3 dup ACKs only halve the window. NewReno stays in FastRecovery on partial ACKs.

## 3. Fast retransmit and fast recovery

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Seg 1
    R-->>S: ACK 2 (next expected)
    S-xR: Seg 2 (lost)
    S->>R: Seg 3
    R-->>S: ACK 2 (dup 1)
    S->>R: Seg 4
    R-->>S: ACK 2 (dup 2)
    S->>R: Seg 5
    R-->>S: ACK 2 (dup 3)
    Note over S: 3 dup ACKs, retransmit now, no RTO wait
    Note over S: ssthresh = cwnd/2, cwnd = ssthresh + 3
    S->>R: Retransmit Seg 2
    R-->>S: ACK 6 (cumulative, new ACK)
    Note over S: Deflate cwnd = ssthresh, congestion avoidance
```

The receiver keeps re-ACKing the first missing byte. Arriving duplicates prove later segments got through, so the network is only mildly congested.

## AIMD sawtooth and convergence to fairness

```text
cwnd
 ^          /|          /|          /|        additive increase: +1 MSS / RTT
 |         / |         / |         / |        multiplicative decrease: x 1/2
 |        /  |        /  |        /  |
 |       /   |       /   |       /   |
 |      /    |      /    |      /    |
 |     /     |/    /     |/    /     |/
 |    /       ----/       ----/
 |   /  (avg = 3/4 of peak window W)
 +-------------------------------------------> time

Two flows, link capacity R (Chiu-Jain plot)
flow2 ^
   R  |\                 fairness line: x1 = x2
      | \   efficiency       .
      |  \  line x1+x2=R   .
      |   \              .     AI moves along 45 degrees,
      |    \          .        MD moves toward origin,
      |     \      .  * fair point (R/2, R/2)
      |      \  .
      |      .\
      +------------------------> flow1
```

## CUBIC window growth around Wmax

```text
cwnd
 ^                                           convex (probe beyond Wmax)
 |                                       ..'
 | Wmax ---------------------......-----'        <- plateau near old loss point
 |                     ...''
 |                ..''          concave (fast, then slow)
 |  0.7 Wmax   .'
 |  loss --> .
 +-----------|----------------|-------------------> time since loss
             0                K = cbrt(Wmax x 0.3 / 0.4)
```
