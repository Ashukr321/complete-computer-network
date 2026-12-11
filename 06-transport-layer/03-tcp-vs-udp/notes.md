# TCP vs UDP

> Transport Layer (OSI Layer 4) · Topic 3

## Definition

- **TCP (Transmission Control Protocol)**, **RFC 9293** (originally RFC 793): a **connection-oriented, reliable, ordered, byte-stream** transport protocol with flow control and congestion control. IP protocol number **6**.
- **UDP (User Datagram Protocol)**, **RFC 768**: a **connectionless, unreliable, message-oriented (datagram)** transport protocol with minimal overhead. IP protocol number **17**.

Both are Layer 4 (transport) protocols that use **port numbers** to multiplex applications over IP.

## How TCP works (step-by-step)

1. **Connection setup: 3-way handshake**
   - Client -> `SYN, seq = x`
   - Server -> `SYN-ACK, seq = y, ack = x+1`
   - Client -> `ACK, ack = y+1` (connection ESTABLISHED; data may follow)
   - Options negotiated in SYNs: MSS, Window Scale, SACK-permitted, Timestamps.
2. **Data transfer**
   - Data is a byte stream; every byte has a **sequence number**.
   - Receiver sends **cumulative ACKs** (next expected byte), optionally **SACK** blocks.
   - Lost segments are retransmitted on **RTO timeout** or **fast retransmit** (3 duplicate ACKs).
   - **Flow control**: receiver advertises window (`rwnd`).
   - **Congestion control**: slow start, congestion avoidance (AIMD), fast recovery; algorithms Reno, CUBIC (Linux/Windows default), BBR.
3. **Connection teardown: 4-way** (`FIN` -> `ACK`, `FIN` -> `ACK`); the side that closes first waits in **TIME_WAIT** for 2×MSL. `RST` aborts immediately.

## How UDP works

1. App hands a message to UDP.
2. UDP adds an **8-byte header** (ports, length, checksum) and passes it to IP. No handshake, no state.
3. Each datagram is independent: may be lost, duplicated or reordered. The application must handle that if it cares.
4. Message boundaries are preserved: one `send()` = one datagram = one `recv()`.

## Header layouts

### TCP header (20 bytes minimum, up to 60 with options)

```text
 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+-------------------------------+-------------------------------+
|          Source Port          |       Destination Port        |
+-------------------------------+-------------------------------+
|                        Sequence Number                        |
+---------------------------------------------------------------+
|                    Acknowledgment Number                      |
+-------+-------+-+-+-+-+-+-+-+-+-------------------------------+
| Data  | Rsvd  |C|E|U|A|P|R|S|F|                               |
|Offset |       |W|C|R|C|S|S|Y|I|            Window             |
|       |       |R|E|G|K|H|T|N|N|                               |
+-------+-------+-+-+-+-+-+-+-+-+-------------------------------+
|           Checksum            |        Urgent Pointer         |
+-------------------------------+-------------------------------+
|              Options (0-40 bytes)             |    Padding    |
+---------------------------------------------------------------+
```

| Field | Size | Purpose |
|-------|------|---------|
| Source / Destination port | 16 + 16 bits | Identify applications |
| Sequence number | 32 bits | Byte number of first data byte (ISN in SYN) |
| Acknowledgment number | 32 bits | Next byte expected (valid when ACK set) |
| Data offset | 4 bits | Header length in 32-bit words (5–15 -> 20–60 B) |
| Flags | 8 bits | CWR, ECE, URG, ACK, PSH, RST, SYN, FIN |
| Window | 16 bits | Receive window (scaled by Window Scale option) |
| Checksum | 16 bits | Header + data + pseudo-header |
| Urgent pointer | 16 bits | Used with URG (rare) |
| Options | 0–40 B | MSS, Window Scale, SACK, Timestamps |

### UDP header (8 bytes fixed)

```text
 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+-------------------------------+-------------------------------+
|          Source Port          |       Destination Port        |
+-------------------------------+-------------------------------+
|            Length             |           Checksum            |
+-------------------------------+-------------------------------+
|                          Data ...                             |
```

Length = header + data (min 8). Checksum is optional in IPv4 (0 = none), **mandatory in IPv6**.

## Comparison table

| Feature | TCP | UDP |
|---------|-----|-----|
| Connection | Connection-oriented (3-way handshake) | Connectionless |
| Reliability | Guaranteed delivery: ACKs, retransmission | Best effort, no ACKs |
| Ordering | In-order delivery via sequence numbers | No ordering |
| Duplicates | Removed | Possible |
| Data unit | Segment; **byte stream** (no message boundaries) | Datagram; **message-oriented** (boundaries kept) |
| Header size | 20–60 bytes | 8 bytes |
| Flow control | Yes (sliding window, `rwnd`) | No |
| Congestion control | Yes (slow start, AIMD, CUBIC/BBR) | No (app must be responsible) |
| Error checking | Checksum + retransmission | Checksum only (drop on error) |
| Speed / latency | Slower: handshake, retransmit, head-of-line blocking | Faster, lower latency |
| State on server | Per-connection state (TCB) | None |
| Broadcast / multicast | No (unicast only) | Yes |
| Connection teardown | FIN/ACK (or RST) | None |
| IP protocol number | 6 | 17 |
| Typical apps | Web (HTTP/1.1, HTTP/2), email, SSH, FTP, DB connections | DNS, DHCP, VoIP/RTP, video calls, online gaming, streaming, SNMP, NTP, TFTP, QUIC |

## Use cases explained

| Use TCP when | Use UDP when |
|--------------|-------------|
| Every byte must arrive correctly and in order (files, web pages, banking, email) | Low latency matters more than perfect delivery (voice, video calls, games) |
| Long-lived sessions with lots of data | Small request/response where a retry is cheap (DNS, NTP, DHCP) |
| You want the OS to handle reliability | You need broadcast/multicast (DHCP Discover, IPTV) |
| | You implement your own reliability on top (QUIC, custom game protocols) |

## QUIC (HTTP/3)

**QUIC** (RFC 9000) is a transport built **on top of UDP** (port 443) by Google, standardized by the IETF, used by **HTTP/3** (RFC 9114):
- Reliability, ordering, flow and congestion control implemented in user space over UDP.
- **TLS 1.3 built in**: 1-RTT handshake, **0-RTT** resumption (TCP+TLS needs 2–3 RTTs).
- **Multiple independent streams**: a lost packet only blocks its own stream, avoiding TCP's **head-of-line blocking**.
- **Connection migration** with connection IDs (Wi-Fi to 4G without reconnecting).
- Encrypted headers make middlebox ossification harder.

## Real-world example

Opening YouTube: DNS lookup over **UDP 53**; page/API over **HTTP/3 = QUIC over UDP 443** (or HTTPS over **TCP 443** if UDP is blocked); a Zoom/WhatsApp call uses **UDP** (RTP/SRTP) because a late packet is useless; downloading a file via SFTP uses **TCP 22**.

Commands:
```
netstat -ano -p tcp      # Windows TCP connections
netstat -ano -p udp
ss -tan / ss -uan        # Linux
Wireshark filters: tcp.flags.syn==1 , udp.port==53 , quic
```

## Advantages / Disadvantages

| | TCP | UDP |
|---|---|---|
| Advantages | Reliable, ordered, flow and congestion control, widely supported through firewalls | Fast, low overhead, no handshake, no state, supports multicast/broadcast, app controls timing |
| Disadvantages | Handshake latency, head-of-line blocking, larger header, server state (SYN flood target) | No reliability/ordering, no congestion control (can flood), often blocked or rate-limited, used for amplification DDoS |

## Key points to remember

- TCP = reliable, ordered, connection-oriented byte stream, RFC 9293, proto **6**, header **20–60 B**.
- UDP = unreliable, connectionless datagrams, RFC 768, proto **17**, header **8 B**.
- TCP handshake: **SYN, SYN-ACK, ACK**; teardown: **FIN, ACK, FIN, ACK**; TIME_WAIT = 2×MSL.
- TCP flags: CWR, ECE, URG, ACK, PSH, RST, SYN, FIN.
- TCP has **flow control** (`rwnd`) and **congestion control** (`cwnd`); UDP has neither.
- UDP preserves message boundaries; TCP does not (apps need framing).
- UDP supports broadcast/multicast; TCP is unicast only.
- DNS, DHCP, VoIP, gaming, streaming -> UDP. Web, email, SSH, file transfer -> TCP.
- **QUIC** = reliable, encrypted, multiplexed transport over UDP; basis of **HTTP/3**.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
