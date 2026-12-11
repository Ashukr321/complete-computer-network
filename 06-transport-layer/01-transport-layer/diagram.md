# Transport Layer — Diagrams

## 1. Multiplexing and demultiplexing with ports

```mermaid
flowchart LR
    subgraph HostA["Client 10.0.0.5"]
        B1["Browser tab 1 port 51544"]
        B2["Browser tab 2 port 51545"]
        D1["DNS client port 50001"]
    end
    subgraph HostB["Server 93.184.216.34"]
        W["Web server port 443"]
    end
    subgraph HostC["Resolver 8.8.8.8"]
        DN["DNS server port 53"]
    end
    B1 -->|"TCP"| W
    B2 -->|"TCP"| W
    D1 -->|"UDP"| DN
```

The server keeps two separate TCP sockets for tabs 1 and 2 because their 4-tuples differ by source port.

## 2. TCP congestion control (Reno) state machine

```mermaid
stateDiagram-v2
    [*] --> SlowStart
    SlowStart --> CongestionAvoidance: cwnd reaches ssthresh
    SlowStart --> FastRecovery: 3 duplicate ACKs
    CongestionAvoidance --> FastRecovery: 3 duplicate ACKs
    FastRecovery --> CongestionAvoidance: new ACK, cwnd set to ssthresh
    SlowStart --> SlowStart: timeout, cwnd 1 MSS
    CongestionAvoidance --> SlowStart: timeout, ssthresh half, cwnd 1 MSS
    FastRecovery --> SlowStart: timeout
```

Loss detected by duplicate ACKs halves cwnd; loss detected by timeout restarts slow start.

## 3. Encapsulation at the transport layer

```mermaid
sequenceDiagram
    participant App as Application
    participant T as Transport (TCP)
    participant N as Network (IP)
    App->>T: Byte stream (HTTP request)
    T->>T: Split into MSS sized segments, add ports, seq, checksum
    T->>N: Segments
    N->>N: Add IP header (src and dst IP)
    Note over T,N: Receiver reverses: IP to TCP demux by 4-tuple to socket
```

Each layer adds its header; the transport header carries the port numbers used for demultiplexing.

```text
cwnd (MSS)
 ^
 |                    x  <- 3 dup ACKs: cwnd halved (fast recovery)
 |                 x  |              x
 |              x     x           x  |
 |          x         |  x     x     x        <- AIMD sawtooth
 |       x  ssthresh..|.....x.                (congestion avoidance:
 |     x              |                        +1 MSS per RTT)
 |   x   slow start (doubles each RTT)
 | x
 +-----------------------------------------------> time (RTTs)

Segment inside a frame:
+-----------+-----------+-------------+------------------+---------+
| Ethernet  | IP header | TCP header  | Application data | FCS     |
| 14 bytes  | 20 bytes  | 20+ bytes   | up to MSS 1460   | 4 bytes |
+-----------+-----------+-------------+------------------+---------+
```
