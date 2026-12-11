# TCP Three-Way Handshake — Interview Questions & Answers

## Basic

### Q1. What is the TCP three-way handshake?
The procedure TCP uses to open a connection: client sends **SYN** (with its ISN), server replies **SYN-ACK** (its own ISN plus ack of the client's ISN+1), client sends **ACK** (ack of server ISN+1). After it both sides are ESTABLISHED and options like MSS, window scale and SACK are negotiated.

### Q2. What do the SYN, ACK, FIN and RST flags mean?
- **SYN**: synchronize sequence numbers (open).
- **ACK**: acknowledgment field is valid.
- **FIN**: sender has finished sending (graceful close).
- **RST**: abort the connection immediately / reject a segment for a non-existent connection.

### Q3. Why is the acknowledgment number ISN + 1 when the SYN carries no data?
The SYN flag consumes one sequence number (so does FIN). This lets the SYN itself be acknowledged and retransmitted reliably. The first data byte therefore has sequence number ISN + 1.

### Q4. Which TCP states does a client and server go through during connection setup?
Client: CLOSED -> SYN_SENT -> ESTABLISHED. Server: CLOSED -> LISTEN -> SYN_RCVD -> ESTABLISHED.

### Q5. How is a TCP connection closed?
Normally a four-way exchange: FIN, ACK, FIN, ACK, because each direction is closed independently (half-close). The active closer goes FIN_WAIT_1 -> FIN_WAIT_2 -> TIME_WAIT; the passive closer goes CLOSE_WAIT -> LAST_ACK -> CLOSED. The middle ACK and FIN can be combined into one segment.

## Intermediate

### Q6. Why three messages and not two?
- With two, the server never learns whether the client received the server's ISN, so the server's direction is not synchronized.
- An old duplicate SYN would immediately create a bogus connection on the server. With three, the client receives an unexpected SYN-ACK and sends RST.
- Three is the minimum: each side must send its ISN and have it acknowledged; the server combines its SYN and ACK in one segment.

### Q7. Why are Initial Sequence Numbers random?
To avoid confusing segments from an old connection with the same 4-tuple, and to stop off-path attackers from guessing sequence numbers to inject or spoof segments. RFC 6528 recommends ISN = clock + keyed hash(4-tuple, secret).

### Q8. What is TIME_WAIT and why does it last 2 x MSL?
The active closer waits 2 x Maximum Segment Lifetime after sending the final ACK so that (a) if the final ACK is lost, the peer's retransmitted FIN can be ACKed again, and (b) delayed segments of this connection expire before the same 4-tuple is reused. Linux uses a fixed 60 s.

### Q9. What options are negotiated in the SYN / SYN-ACK?
| Option | Purpose |
|--------|---------|
| MSS | Largest segment payload the sender can receive (1460 on Ethernet IPv4) |
| Window Scale | Shift count to allow windows above 64 KB (RFC 7323) |
| SACK-Permitted | Enables selective acknowledgment (RFC 2018) |
| Timestamps | RTT measurement and PAWS (RFC 7323) |
| TFO cookie | TCP Fast Open (RFC 7413) |
Most options are only valid if both sides offer them in the handshake.

### Q10. What happens if the SYN arrives at a port with no listener?
The server's TCP replies with **RST+ACK**; the client's connect() fails with "connection refused". If a firewall silently drops the SYN instead, the client retransmits the SYN with exponential backoff and eventually times out.

## Advanced

### Q11. Explain a SYN flood attack and how SYN cookies defend against it.
Attacker sends many SYNs (spoofed sources) and never sends the final ACK, filling the server's half-open queue so real clients are rejected. With SYN cookies, once the queue is full the server keeps no state and encodes a hash of the 4-tuple, a time counter and an MSS index into its ISN. A legitimate ACK carries ack = cookie + 1, the server verifies the hash and creates the connection. Trade-off: some options (e.g. large window scale) may be lost unless encoded in timestamps. Other defenses: larger backlog, fewer SYN-ACK retries, SYN proxy, upstream scrubbing.

### Q12. A server shows thousands of sockets in CLOSE_WAIT. What is wrong?
CLOSE_WAIT means the peer sent FIN and the kernel ACKed it, but the **local application has not called close()**. It is an application bug (leaked sockets, missing finally/close, stuck threads). Fix the code path; kernel tuning will not help. Check with `ss -tanp state close-wait` to find the process.

### Q13. A client making many short HTTP calls runs out of ephemeral ports. Why and how to fix?
Each actively closed connection sits in TIME_WAIT for about 60 s holding its 4-tuple. Thousands of connections per second exhaust the ~28k default ephemeral range. Fixes: use keep-alive / connection pooling, widen `ip_local_port_range`, enable `tcp_tw_reuse` for outgoing connections, spread across more destination IPs/ports, or let the server close first.

### Q14. How does TCP Fast Open save a round trip and what is the risk?
On a first connection the client obtains a cookie from the server. On later connections it sends SYN + cookie + request data; the server validates the cookie and hands data to the application before the 3rd ACK, so the response can go out in the SYN-ACK RTT. Risk: SYN data can be duplicated/replayed, so only idempotent requests should use it; middleboxes may also drop SYNs carrying data.

### Q15. How would you troubleshoot "connection timed out" vs "connection refused" with tcpdump?
- Capture: `tcpdump -nn -i any host <server> and tcp port <port>`.
- Refused: you see SYN followed by RST — the host is reachable but nothing listens (or a firewall rejects).
- Timed out: repeated SYNs with growing gaps and no reply — packet dropped by a firewall, routing problem, or server backlog full. Capture on the server side too; if SYNs arrive but no SYN-ACK leaves, check listen backlog, iptables, and SYN-flood counters (`netstat -s`).
- SYN-ACK seen but no final ACK: asymmetric routing or a stateful firewall dropping the return path.
