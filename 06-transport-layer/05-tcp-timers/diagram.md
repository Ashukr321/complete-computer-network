# TCP Timers — Diagrams

## 1. Retransmission timeout with exponential backoff

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Seg seq=1000 (start RTO = 1s)
    Note over R: Segment lost
    Note over S: RTO expires after 1s
    S->>R: Retransmit seq=1000 (RTO doubled to 2s)
    Note over R: Lost again
    Note over S: RTO expires after 2s
    S->>R: Retransmit seq=1000 (RTO doubled to 4s)
    R-->>S: ACK 2000
    Note over S: Karn - no RTT sample from retransmitted segment
```

Each timeout retransmits the oldest unACKed segment and doubles the RTO. The RTT of a retransmitted segment is not used to update SRTT.

## 2. Zero window and the persistence timer

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Data (fills receiver buffer)
    R-->>S: ACK, window = 0
    Note over S: Start persistence timer
    R--xS: Window update win=4096 (lost)
    Note over S: Persistence timer expires
    S->>R: Zero window probe (1 byte)
    R-->>S: ACK, window = 4096
    S->>R: Resume sending data
```

Without the probe, the lost window update would leave both sides waiting forever.

## 3. Where TIME_WAIT and FIN_WAIT_2 timers sit in connection close

```mermaid
stateDiagram-v2
    ESTABLISHED --> FIN_WAIT_1: app close, send FIN
    FIN_WAIT_1 --> FIN_WAIT_2: recv ACK of FIN
    FIN_WAIT_2 --> TIME_WAIT: recv FIN, send ACK
    FIN_WAIT_2 --> CLOSED: FIN_WAIT_2 timer expires (orphan)
    FIN_WAIT_1 --> CLOSING: recv FIN, send ACK
    CLOSING --> TIME_WAIT: recv ACK
    TIME_WAIT --> CLOSED: 2MSL timer expires
```

Only the active closer passes through FIN_WAIT_2 and TIME_WAIT.

## RTO calculation at a glance

```text
 RTT sample R --> RTTVAR = 3/4*RTTVAR + 1/4*|SRTT - R|
              --> SRTT   = 7/8*SRTT   + 1/8*R
              --> RTO    = max(1s, SRTT + 4*RTTVAR)

 timeline of timers on one connection:
 [SYN]--[ESTABLISHED: RTO, delayed-ACK, persist, keepalive]--[FIN]--[FIN_WAIT_2 timer]--[TIME_WAIT 2MSL]--[CLOSED]
```
