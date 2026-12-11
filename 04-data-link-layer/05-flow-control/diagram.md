# Flow Control — Diagrams

## 1. Stop-and-Wait ARQ (lost frame and lost ACK)

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Frame 0
    R-->>S: ACK 1
    S-xR: Frame 1 lost
    Note over S: Timeout, retransmit
    S->>R: Frame 1
    R--xS: ACK 0 lost
    Note over S: Timeout, retransmit Frame 1
    S->>R: Frame 1 duplicate
    Note over R: Seq 1 already received, discard, re-ACK
    R-->>S: ACK 0
    S->>R: Frame 0 next
```
Alternating sequence numbers 0 and 1 let the receiver detect duplicates.

## 2. Go-Back-N ARQ (m = 3, window 7)

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Frame 0
    S-xR: Frame 1 lost
    S->>R: Frame 2
    S->>R: Frame 3
    R-->>S: ACK 1 cumulative
    Note over R: Frames 2 and 3 out of order, discarded
    Note over S: Timer for Frame 1 expires
    S->>R: Frame 1 resent
    S->>R: Frame 2 resent
    S->>R: Frame 3 resent
    R-->>S: ACK 4
```
After a loss, the sender goes back and resends the lost frame and every frame after it.

## 3. Selective Repeat ARQ (m = 3, window 4)

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Frame 0
    S-xR: Frame 1 lost
    S->>R: Frame 2
    S->>R: Frame 3
    R-->>S: ACK 0
    R-->>S: NAK 1
    Note over R: Buffer frames 2 and 3
    R-->>S: ACK 2
    R-->>S: ACK 3
    S->>R: Frame 1 resent only
    R-->>S: ACK 1
    Note over R: Deliver 1, 2, 3 in order to upper layer
```
Only the missing frame is retransmitted; the receiver buffers out-of-order frames.

## 4. Sliding window (sender side, m = 3)

```text
 Sequence numbers wrap 0..7

  acked     |<------- window N = 4 ------->|   cannot send yet
 ...  6  7  |  0     1     2     3         |  4  5  6  7  0 ...
            |  sent  sent  ok to  ok to    |
            |  unack unack send   send     |
            ^ base (oldest unacked)

 ACK for frame 0 arrives -> window slides right by one:

 ...  7  0  |  1     2     3     4         |  5  6  7  0 ...

 Window limits:
   Go-Back-N:        sender 2^m - 1 = 7, receiver 1
   Selective Repeat: sender = receiver = 2^(m-1) = 4

 Efficiency:
   Stop-and-Wait:  eta = 1 / (1 + 2a)          a = Tp / Tt
   Sliding window: eta = N / (1 + 2a), max 1
   Example Tt = 1 ms, Tp = 10 ms -> a = 10
     SW  eta = 1/21  = 4.8 %
     N=7 eta = 7/21  = 33 %
     N>=21 -> 100 %
```

## 5. Timeline view (Stop-and-Wait cycle)

```text
 Sender   |==Tt==|..........Tp..........|          |==Tt==|
          frame 0 leaves                 ACK back   frame 1
 Receiver        ..........Tp..........|ACK|
          <------------- Tt + 2Tp ------------------>
          useful time = Tt  ->  eta = Tt / (Tt + 2Tp)
```
