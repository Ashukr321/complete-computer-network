# Pipelining — Interview Questions & Answers

## Basic

### Q1. What is pipelining in networking?
Sending multiple packets without waiting for the ACK of each one, keeping up to N unacknowledged packets in flight. It keeps the link busy during the round-trip time instead of idling as in Stop-and-Wait.

### Q2. Why is Stop-and-Wait inefficient?
The sender transmits one packet then waits a full RTT. On long or fast links, L/R is tiny compared to RTT, so utilization `(L/R)/(RTT+L/R)` is very low (e.g. 0.027% for 1 KB on a 1 Gbps, 30 ms link).

### Q3. What is the formula for utilization with pipelining?
`U = N·(L/R) / (RTT + L/R)`, capped at 1, where N is the window size, L the packet size and R the link rate.

### Q4. Which protocols use pipelining?
Go-Back-N and Selective Repeat ARQ, TCP (sliding window), and HTTP at the application layer (HTTP/1.1 pipelining, HTTP/2 multiplexing).

### Q5. What resources does pipelining require?
A larger sequence-number range than the window, sender buffers for unACKed packets (for retransmission), receiver buffers (for SR/TCP out-of-order data), and timers.

## Intermediate

### Q6. Compare Go-Back-N and Selective Repeat.
| | GBN | SR |
|---|---|---|
| Receiver buffers out-of-order | No | Yes |
| ACK | Cumulative | Individual |
| Retransmit on loss | Lost + all later packets | Only lost packet |
| Max window, k-bit seq | 2^k − 1 | 2^(k−1) |

### Q7. Why must the Selective Repeat window be at most half the sequence space?
If the window is larger, after all ACKs are lost the receiver cannot tell whether an arriving packet with sequence number x is a retransmission of an old packet or a new packet that wrapped around. Limiting the window to 2^(k−1) keeps old and new windows disjoint.

### Q8. What is the bandwidth-delay product and why does it matter?
`BDP = R × RTT`: the amount of data that can be in flight. To fully use the link the window must be at least the BDP. Example: 1 Gbps × 50 ms = 6.25 MB, far above TCP's 64 KB unscaled max, hence the Window Scale option.

### Q9. What is HTTP/1.1 pipelining and why was it abandoned?
Sending several requests on one persistent connection without waiting for responses. Responses must come back in request order, so one slow response blocks the rest (head-of-line blocking). Combined with proxy bugs and the idempotency requirement, browsers disabled it.

### Q10. How does HTTP/2 improve on pipelining?
It splits messages into binary frames tagged with stream IDs and interleaves them on one TCP connection, so responses can arrive in any order. It also adds header compression (HPACK) and stream prioritization. HOL blocking remains at the TCP layer on packet loss.

## Advanced

### Q11. A file transfer between two data centres (1 Gbps, 100 ms RTT) runs at only ~5 Mbps. Diagnose.
Throughput ≈ window / RTT. 5 Mbps × 0.1 s ≈ 64 KB, so the effective window is about 64 KB — window scaling is disabled or socket buffers are small. Required window = BDP = 12.5 MB. Fix: enable window scaling, raise `net.core.rmem_max`/`wmem_max` and `tcp_rmem`/`tcp_wmem`, or use parallel streams.

### Q12. Compute utilization: L = 1500 bytes, R = 100 Mbps, RTT = 10 ms, window N = 50.
L/R = 12000 / 1e8 = 0.12 ms. U = 50 × 0.12 / (10 + 0.12) = 6 / 10.12 ≈ 0.59 (59%). Window for full use: (10.12)/0.12 ≈ 85 packets.

### Q13. On a lossy wireless link, would you choose GBN or SR? Why?
SR. With GBN each loss triggers retransmission of the whole window, wasting bandwidth exactly when the channel is bad. SR resends only the missing packets at the cost of receiver buffering and per-packet timers. Real systems (Wi-Fi block ACK, TCP SACK) follow this approach.

### Q14. Why does HTTP/3 use QUIC instead of TCP?
TCP delivers a single ordered byte stream, so one lost packet stalls all HTTP/2 streams. QUIC implements streams in the transport with independent loss recovery, so a loss only delays its own stream. QUIC also combines transport and TLS 1.3 handshakes (1-RTT, or 0-RTT on resumption) and supports connection migration.
