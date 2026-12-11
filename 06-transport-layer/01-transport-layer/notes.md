# Transport Layer

> Transport Layer (OSI Layer 4) · Topic 1

## Definition

The **transport layer** (OSI Layer 4, TCP/IP "Transport") provides **logical end-to-end communication between processes** running on different hosts. The network layer (IP) delivers packets host-to-host; the transport layer delivers data **process-to-process** using **port numbers**. Its data unit is a **segment** (TCP) or **datagram** (UDP).

Main protocols: **TCP** (RFC 9293), **UDP** (RFC 768), **SCTP** (RFC 9260), **QUIC** (RFC 9000, runs over UDP).

## How it works (responsibilities)

1. **Process-to-process delivery** - identifies the sending and receiving application via ports.
2. **Multiplexing / demultiplexing**
   - Mux (sender): gather data from many sockets, add headers with port numbers, hand to IP.
   - Demux (receiver): use header fields to deliver each segment to the right socket.
   - UDP socket is identified by (dst IP, dst port). TCP connection socket by the **4-tuple** (src IP, src port, dst IP, dst port) - plus protocol = 5-tuple.
3. **Segmentation and reassembly** - split app byte stream into segments sized to MSS (typically 1460 bytes on Ethernet: 1500 MTU - 20 IP - 20 TCP), reassemble in order.
4. **Connection management** - TCP 3-way handshake (SYN, SYN-ACK, ACK) and 4-way close (FIN/ACK).
5. **Reliability** - sequence numbers, ACKs, checksums, retransmission (timeouts, fast retransmit), duplicate detection.
6. **Flow control** - receiver advertises a receive window (`rwnd`) so the sender does not overflow the receiver's buffer.
7. **Congestion control** - sender limits its rate with a congestion window (`cwnd`) so it does not overwhelm the network. Effective window = `min(cwnd, rwnd)`.
8. **Error detection** - 16-bit Internet checksum (mandatory in TCP, optional in UDP over IPv4, mandatory over IPv6).

## Key concepts / types

### Port addressing

| Range | Name | Examples |
|-------|------|----------|
| 0 - 1023 | Well-known (system) ports | 20/21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS |
| 1024 - 49151 | Registered ports (IANA) | 3306 MySQL, 5432 PostgreSQL, 6379 Redis, 27017 MongoDB, 8080 HTTP-alt |
| 49152 - 65535 | Dynamic / ephemeral ports | Client-side source ports (Linux default range 32768-60999) |

A **socket** = IP address + port. Port fields are 16-bit -> 65,536 ports.

### Protocol comparison

| Feature | TCP | UDP | SCTP | QUIC |
|---------|-----|-----|------|------|
| Connection | Connection-oriented (3-way handshake) | Connectionless | Connection-oriented (4-way handshake with cookie) | Connection-oriented, 1-RTT (0-RTT resumption), TLS 1.3 built in |
| Reliability | Reliable, ordered | None | Reliable; ordered or unordered per stream | Reliable per stream |
| Data model | Byte stream | Message (datagram) | Message-oriented, multi-stream | Multiple streams |
| Head-of-line blocking | Yes (one stream) | N/A | No across streams | No across streams |
| Flow / congestion control | Yes / Yes | No / No | Yes / Yes | Yes / Yes (pluggable) |
| Header size | 20-60 bytes | 8 bytes | 12-byte common header + chunks | Variable, mostly encrypted |
| Multi-homing | No (MPTCP extension) | No | Yes | Connection migration via connection IDs |
| Uses | HTTP/1.1, HTTP/2, SSH, SMTP, DB connections | DNS, DHCP, VoIP, gaming, video streaming, SNMP | Telecom signaling (SS7 over IP, Diameter), WebRTC data channels | HTTP/3, Google services |

### TCP header (key fields)

```text
 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+-------------------------------+-------------------------------+
|          Source Port          |       Destination Port        |
+-------------------------------+-------------------------------+
|                        Sequence Number                        |
+---------------------------------------------------------------+
|                     Acknowledgment Number                     |
+-------+-------+---------------+-------------------------------+
| Offset| Rsvd  |C|E|U|A|P|R|S|F|            Window             |
+-------+-------+---------------+-------------------------------+
|           Checksum            |        Urgent Pointer         |
+-------------------------------+-------------------------------+
|                    Options (MSS, SACK, WScale, TS)            |
+---------------------------------------------------------------+

UDP header: Source Port (16) | Dest Port (16) | Length (16) | Checksum (16)  = 8 bytes
```

### Congestion control (TCP Reno / NewReno, RFC 5681)

| Phase | Trigger | cwnd behavior |
|-------|---------|---------------|
| Slow start | Connection start, or after RTO | cwnd starts at initial window (IW = 10 MSS, RFC 6928) and grows by 1 MSS per ACK -> **doubles every RTT** (exponential) until `cwnd >= ssthresh` |
| Congestion avoidance | `cwnd >= ssthresh` | Additive increase: +1 MSS per RTT (linear) |
| Fast retransmit | 3 duplicate ACKs | Retransmit the missing segment immediately without waiting for RTO |
| Fast recovery | After fast retransmit | `ssthresh = cwnd/2`, `cwnd = ssthresh + 3 MSS`, inflate per dup ACK, deflate to ssthresh on new ACK, continue in congestion avoidance |
| Timeout (RTO) | Retransmission timer expires | `ssthresh = cwnd/2`, `cwnd = 1 MSS`, back to slow start |

This is **AIMD** (Additive Increase, Multiplicative Decrease), producing the TCP "sawtooth".

| Algorithm | Idea | Where |
|-----------|------|-------|
| Reno / NewReno | Loss-based AIMD | Classic |
| CUBIC (RFC 9438) | Cubic growth function of time since last loss, good on high BDP links | Linux, Windows, macOS default |
| BBR | Model-based: estimates bottleneck bandwidth and min RTT, not loss-driven | Google, YouTube; optional in Linux |

**Flow control vs congestion control**: flow control protects the *receiver* (rwnd, advertised by receiver); congestion control protects the *network* (cwnd, computed by sender).

### Bandwidth-delay product

`BDP = bandwidth x RTT`. To fill a 1 Gbps link with 100 ms RTT you need ~12.5 MB in flight, which requires TCP **window scaling** (RFC 7323), since the raw window field is limited to 65,535 bytes.

## Real-world example

Loading `https://example.com` over HTTP/2: the browser opens a TCP connection from ephemeral port 51544 to port 443. The server demultiplexes on the 4-tuple, slow start begins at 10 MSS (~14 KB), so the first RTT can carry ~14 KB of HTML - which is why critical page content is kept small. A lost packet stalls all HTTP/2 streams (TCP head-of-line blocking); HTTP/3 over QUIC fixes this by doing per-stream reliability over UDP. Meanwhile DNS lookups went over UDP port 53, and a Zoom call uses UDP/RTP because late packets are useless.

## Advantages / Disadvantages

| Protocol | Advantages | Disadvantages |
|----------|-----------|---------------|
| TCP | Reliable, ordered, congestion-aware, universal | Handshake latency, HOL blocking, ossified (hard to change) |
| UDP | Minimal overhead, no handshake, multicast/broadcast, app controls timing | No reliability/ordering/congestion control (app must handle) |
| SCTP | Multi-streaming, multi-homing, message boundaries | Poor NAT/firewall traversal, limited OS/app support |
| QUIC | 0/1-RTT setup, encrypted, no HOL across streams, connection migration | User-space CPU cost, UDP sometimes blocked/throttled, harder to inspect |

## Key points to remember

- Transport = process-to-process; network = host-to-host; ports identify processes.
- TCP demux uses the 4-tuple; UDP demux uses destination IP + port.
- Port ranges: 0-1023 well-known, 1024-49151 registered, 49152-65535 dynamic.
- TCP header 20 bytes minimum, UDP header 8 bytes.
- Send window = `min(cwnd, rwnd)`; flow control = receiver, congestion control = network.
- Slow start: exponential until ssthresh; congestion avoidance: +1 MSS/RTT.
- 3 dup ACKs -> fast retransmit + fast recovery (cwnd halved); timeout -> cwnd = 1 MSS.
- CUBIC is the default in most OSes; BBR is model-based.
- QUIC = UDP + TLS 1.3 + streams + congestion control in user space; basis of HTTP/3.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
