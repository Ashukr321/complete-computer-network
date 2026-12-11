# Transport Layer — Interview Questions & Answers

## Basic

### Q1. What are the responsibilities of the transport layer?
Process-to-process delivery via ports, multiplexing/demultiplexing, segmentation and reassembly, connection management, reliability (TCP), flow control, congestion control and error detection (checksum).

### Q2. Difference between the network layer and the transport layer?
Network layer (IP) delivers packets **host to host** using IP addresses, best-effort. Transport layer delivers data **process to process** using ports, and may add reliability, ordering, flow and congestion control (TCP).

### Q3. TCP vs UDP?
| TCP | UDP |
|-----|-----|
| Connection-oriented, reliable, ordered | Connectionless, unreliable, unordered |
| Byte stream | Message boundaries preserved |
| Flow + congestion control | None |
| 20-byte min header | 8-byte header |
| HTTP/1.1, HTTP/2, SSH, SMTP | DNS, DHCP, VoIP, games, QUIC |

### Q4. What is a port and what are the port ranges?
A 16-bit number identifying an application endpoint on a host. 0-1023 well-known (80 HTTP, 443 HTTPS, 22 SSH, 53 DNS), 1024-49151 registered (3306 MySQL, 5432 Postgres), 49152-65535 dynamic/ephemeral (client source ports).

### Q5. What is multiplexing and demultiplexing?
Multiplexing: the sender gathers data from many sockets and adds transport headers (ports) before passing to IP. Demultiplexing: the receiver uses those header fields to deliver each segment to the correct socket.

## Intermediate

### Q6. How does a server on port 443 handle thousands of clients on the same port?
TCP connection sockets are identified by the 4-tuple (src IP, src port, dst IP, dst port). All clients share dst port 443, but each has a distinct src IP/port pair, so the kernel demuxes each segment to its own connection socket created by `accept()`.

### Q7. Flow control vs congestion control?
Flow control protects the **receiver**: receiver advertises `rwnd` (window field). Congestion control protects the **network**: sender maintains `cwnd` based on loss/delay signals. Sender transmits at most `min(cwnd, rwnd)` unacknowledged bytes.

### Q8. Explain slow start and congestion avoidance.
Slow start: cwnd starts at the initial window (10 MSS on modern stacks) and grows by 1 MSS per ACK, doubling each RTT, until it reaches ssthresh. Congestion avoidance: then grows linearly by about 1 MSS per RTT. On loss, ssthresh = cwnd/2.

### Q9. What are fast retransmit and fast recovery?
When the sender gets **3 duplicate ACKs** it infers a single segment was lost (later ones arrived), retransmits it immediately (fast retransmit) without waiting for RTO, sets `ssthresh = cwnd/2` and continues from about that value (fast recovery) instead of dropping to 1 MSS.

### Q10. Why does QUIC run over UDP instead of being a new transport protocol?
Middleboxes (NATs, firewalls) only pass TCP and UDP reliably; a new IP protocol number (like SCTP's 132) would be blocked - protocol ossification. Building on UDP lets QUIC be deployed in user space, iterate quickly, encrypt its headers, and avoid TCP head-of-line blocking.

## Advanced

### Q11. A file transfer between India and the US over a 1 Gbps link only reaches ~5 Mbps. Why?
Throughput <= window / RTT. With RTT ~250 ms and a 64 KB window (no window scaling) max is ~2 Mbps; small socket buffers or disabled `tcp_window_scaling` cap it similarly. Also packet loss with loss-based congestion control (Mathis: throughput ~ MSS / (RTT x sqrt(loss))). Fix: enable window scaling, raise `tcp_rmem/tcp_wmem`, consider BBR, parallel streams, check loss.

### Q12. When would you choose UDP for a backend system?
When latency matters more than reliability or the app wants its own reliability: real-time media (RTP), multiplayer game state, DNS, metrics (StatsD), service discovery/gossip, or building a custom protocol (QUIC). Remember to handle loss, ordering, rate limiting and amplification abuse yourself.

### Q13. Explain TCP head-of-line blocking and how HTTP/3 solves it.
TCP delivers a strictly ordered byte stream; if one segment is lost, all later bytes wait in the receive buffer until it is retransmitted. With HTTP/2 many streams share one TCP connection, so one loss stalls all of them. QUIC implements independent streams over UDP; a loss affects only the stream whose data was in the lost packet.

### Q14. What is the difference between Reno, CUBIC and BBR?
Reno: loss-based AIMD, linear growth, poor on high-BDP links. CUBIC: loss-based, window grows as a cubic function of time since last loss, recovers bandwidth faster; default on Linux/Windows/macOS. BBR: model-based, measures bottleneck bandwidth and min RTT to pace sending, keeps queues small (less bufferbloat), performs well on lossy links but can be unfair to CUBIC flows.

### Q15. A client sees "connection refused" vs "connection timed out". What does each tell you at the transport layer?
Refused: the SYN reached the host but no socket was listening on that port, so the kernel replied with **RST** (or a firewall rejected actively). Timed out: no reply to SYN at all - host down, route issue, or a firewall/security group silently **dropping** packets. Check with `ss -ltnp`, `telnet/nc host port`, `tcpdump`, and firewall rules.
