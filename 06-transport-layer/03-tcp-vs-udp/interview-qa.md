# TCP vs UDP — Interview Questions & Answers

## Basic

### Q1. What is the main difference between TCP and UDP?
TCP is connection-oriented and reliable: handshake, ACKs, retransmissions, ordering, flow and congestion control. UDP is connectionless and best-effort: no handshake, no ACKs, no ordering, just ports, length and checksum.

### Q2. What are the header sizes?
TCP: 20 bytes minimum, up to 60 with options. UDP: fixed 8 bytes.

### Q3. Name applications that use TCP and UDP.
TCP: HTTP/HTTPS (HTTP/1.1, HTTP/2), SMTP, SSH, FTP, databases. UDP: DNS, DHCP, NTP, SNMP, TFTP, VoIP/RTP, online games, live streaming, QUIC/HTTP/3.

### Q4. Explain the TCP 3-way handshake.
Client sends SYN with its initial sequence number; server replies SYN-ACK with its ISN and ack = client ISN + 1; client sends ACK with ack = server ISN + 1. Both sides now agree on sequence numbers and options (MSS, window scale, SACK).

### Q5. Why is UDP faster than TCP?
No connection setup, no waiting for ACKs or retransmissions, no congestion control throttling, a smaller header, and no head-of-line blocking. The trade-off is no delivery guarantee.

## Intermediate

### Q6. How does TCP ensure reliability?
Sequence numbers on every byte, cumulative ACKs (plus SACK), retransmission on timeout (RTO) or after 3 duplicate ACKs (fast retransmit), checksums, and reordering/deduplication at the receiver.

### Q7. Why does DNS use UDP? When does it use TCP?
Queries and answers are small and a single request/response; UDP avoids handshake latency and server state. DNS uses TCP for zone transfers and for responses too large for UDP (TC bit set).

### Q8. What is meant by "TCP is a byte stream, UDP is message-oriented"?
TCP doesn't preserve write boundaries: two `send()` calls may arrive in one `recv()` or split, so applications need framing (length prefixes, delimiters). UDP delivers each datagram as a whole unit, exactly as sent, or not at all.

### Q9. Explain the TCP 4-way termination and TIME_WAIT.
Each direction is closed separately: FIN -> ACK, then FIN -> ACK. The active closer enters TIME_WAIT for 2×MSL to ensure the last ACK can be retransmitted if lost and so old duplicate segments expire before the same 4-tuple is reused.

### Q10. Can UDP be reliable?
UDP itself is not, but the application can add reliability on top: sequence numbers, ACKs, retransmission, FEC. Examples: QUIC, TFTP (stop-and-wait), RTP with RTCP feedback, game netcode.

## Advanced

### Q11. Why do video calls use UDP instead of TCP?
Real-time media is time-sensitive: a retransmitted packet arriving late is useless, and TCP's retransmission and head-of-line blocking would freeze the stream. With UDP the app tolerates small losses (concealment, FEC) and adapts bitrate itself.

### Q12. What is QUIC and why was it built on UDP?
QUIC (RFC 9000) is a reliable, encrypted, multiplexed transport used by HTTP/3. It runs over UDP because middleboxes and OS kernels make deploying a new transport protocol (or changing TCP) nearly impossible. Benefits: TLS 1.3 built in with 1-RTT/0-RTT setup, independent streams without head-of-line blocking, connection migration, user-space evolution.

### Q13. What is a SYN flood and why doesn't it affect UDP the same way?
An attacker sends many SYNs (often spoofed) and never completes the handshake, filling the server's half-open connection queue. Defenses: SYN cookies, backlog tuning, rate limiting. UDP has no connection state, but is abused for reflection/amplification attacks (DNS, NTP, memcached) because spoofed small requests produce large responses.

### Q14. HTTP/2 over TCP suffers on lossy mobile networks. Why?
HTTP/2 multiplexes many streams over one TCP connection. A single lost TCP segment blocks delivery of all later bytes (TCP head-of-line blocking) until retransmitted, stalling every stream. HTTP/3 over QUIC isolates loss to the affected stream.

### Q15. You're designing a multiplayer game. TCP or UDP?
Typically UDP for real-time state (player positions), sending frequent snapshots where only the latest matters, with custom reliability only for important events (purchases, chat) or a separate TCP/QUIC channel for them. Add sequence numbers, rate control and encryption. TCP's retransmission delays would cause lag spikes.
