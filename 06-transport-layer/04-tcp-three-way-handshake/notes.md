# TCP Three-Way Handshake

> Transport Layer (OSI Layer 4) · Topic 4

## Definition

The **TCP three-way handshake** is the connection-establishment procedure TCP (RFC 9293, which obsoletes RFC 793) uses before any application data is exchanged. Client and server exchange three segments — **SYN**, **SYN-ACK**, **ACK** — to:

- agree that both sides are reachable and willing to talk,
- exchange and acknowledge each side's **Initial Sequence Number (ISN)**,
- negotiate options such as **MSS**, **Window Scale**, **SACK-permitted** and **Timestamps**.

TCP is full-duplex, so each direction has its own sequence space; the handshake synchronizes both.

## How it works

1. **SYN (client → server)** — Client picks a random ISN `x`, sets `SYN=1`, `seq=x`. Client state: `CLOSED → SYN_SENT`.
2. **SYN-ACK (server → client)** — Server (in `LISTEN`) picks its own ISN `y`, replies `SYN=1, ACK=1, seq=y, ack=x+1`. Server state: `LISTEN → SYN_RCVD`.
3. **ACK (client → server)** — Client sends `ACK=1, seq=x+1, ack=y+1`. Client → `ESTABLISHED`; on receipt, server → `ESTABLISHED`.

A SYN and a FIN each **consume one sequence number** even though they carry no data; that is why the ack is `ISN+1`.

### Worked example

| # | Direction | Flags | seq | ack | Notes |
|---|-----------|-------|-----|-----|-------|
| 1 | C → S | SYN | 1000 | – | Client ISN = 1000, MSS=1460, WS=7, SACK_PERM |
| 2 | S → C | SYN, ACK | 5000 | 1001 | Server ISN = 5000 |
| 3 | C → S | ACK | 1001 | 5001 | Connection established |
| 4 | C → S | ACK, PSH (100 bytes) | 1001 | 5001 | First data: bytes 1001–1100 |
| 5 | S → C | ACK | 5001 | 1101 | Ack = next byte expected |

Wireshark shows **relative** sequence numbers by default (0, 1, ...); the real ISNs are random 32-bit values.

### Why the ISN is random

- Prevents segments from an **old incarnation** of the same 4-tuple being accepted as new data.
- Makes **blind spoofing / session hijacking** harder (RFC 6528 recommends a keyed hash of the 4-tuple plus a clock).

## Key concepts / types

### TCP header fields used in the handshake

| Field | Size | Role |
|-------|------|------|
| Source / Destination port | 16 bits each | Identify the sockets |
| Sequence number | 32 bits | ISN in SYN; first data byte otherwise |
| Acknowledgment number | 32 bits | Next byte expected (valid when ACK=1) |
| Flags | SYN, ACK, FIN, RST, PSH, URG, ECE, CWR | Control |
| Window | 16 bits | Receive window (scaled after WS option) |
| Options | up to 40 bytes | MSS, WS, SACK_PERM, Timestamps, TFO cookie |

### Why three and not two?

- With two messages the **server cannot know the client received its ISN**. The third ACK confirms `y`.
- Protects against **delayed duplicate SYNs**: if an old SYN arrives, the server sends SYN-ACK; the client sees an ack it does not expect and replies **RST**, so no half-open bogus connection is created.
- Three is the minimum to synchronize two independent sequence spaces (each side sends its ISN and gets it acknowledged — the middle segment combines the server's SYN and ACK).
- Four would work (separate SYN and ACK from server) but is wasteful.

### Four-way termination

| Step | Segment | Sender state after |
|------|---------|--------------------|
| 1 | Active closer sends FIN (seq=u) | FIN_WAIT_1 |
| 2 | Passive side ACKs (ack=u+1) | Passive: CLOSE_WAIT; active: FIN_WAIT_2 |
| 3 | Passive side app calls close(), sends FIN (seq=v) | LAST_ACK |
| 4 | Active side ACKs (ack=v+1) | TIME_WAIT for 2 x MSL, then CLOSED |

- Steps 2 and 3 can merge into one FIN-ACK (a "three-way close").
- **Simultaneous close** passes through `CLOSING`.
- **TIME_WAIT** (2 x MSL; Linux uses a fixed 60 s) ensures the final ACK can be retransmitted and old duplicates die out.
- **RST** aborts a connection immediately without the FIN exchange.

### TCP states

| State | Meaning |
|-------|---------|
| CLOSED | No connection |
| LISTEN | Server waiting for SYN (passive open) |
| SYN_SENT | Client sent SYN, awaiting SYN-ACK |
| SYN_RCVD | Server received SYN, sent SYN-ACK |
| ESTABLISHED | Data transfer |
| FIN_WAIT_1 | Sent FIN, awaiting ACK |
| FIN_WAIT_2 | Our FIN ACKed, awaiting peer FIN |
| CLOSE_WAIT | Peer sent FIN, waiting for local app to close |
| LAST_ACK | Sent our FIN after CLOSE_WAIT, awaiting ACK |
| CLOSING | Simultaneous close |
| TIME_WAIT | Waiting 2 x MSL before reuse |

### SYN flood and SYN cookies

- **SYN flood**: attacker sends many SYNs (often spoofed source IPs) and never completes the handshake. Each fills a slot in the server's **SYN (half-open) backlog**, so legitimate clients are refused.
- **SYN cookies** (RFC 4987 describes mitigations): when the backlog is full the server keeps **no state**; it encodes a hash of the 4-tuple, a timestamp and the MSS into its ISN `y`. A genuine client's ACK returns `y+1`, so the server can verify and rebuild the connection. Linux: `net.ipv4.tcp_syncookies=1`.
- Other defenses: bigger backlog (`tcp_max_syn_backlog`), fewer SYN-ACK retries, rate limiting, SYN proxies / scrubbing services.

### TCP Fast Open (TFO, RFC 7413)

- First connection: client requests a **TFO cookie** in the SYN; server returns it in SYN-ACK.
- Later connections: client sends **SYN + cookie + data**; server can deliver data to the app before the handshake completes, saving one RTT.
- Caveat: data in SYN may be replayed, so only idempotent requests should use it. TLS 1.3 0-RTT and QUIC solve the same latency problem.

### Observing the handshake

```bash
# tcpdump: only SYN or FIN/RST segments on port 443
sudo tcpdump -i any -nn 'tcp port 443 and (tcp[tcpflags] & (tcp-syn|tcp-fin|tcp-rst) != 0)'

# Socket states
ss -tan              # Linux
netstat -an          # Windows / macOS
```

Wireshark display filters: `tcp.flags.syn==1 && tcp.flags.ack==0` (SYN only), `tcp.flags.syn==1 && tcp.flags.ack==1` (SYN-ACK). Use *Statistics -> Flow Graph* for a timeline.

## Real-world example

Opening `https://example.com`: the browser resolves DNS, then the OS sends SYN to port 443, receives SYN-ACK, sends ACK (1 RTT), then the TLS handshake starts (1 RTT for TLS 1.3), then the HTTP request. On a 100 ms RTT link, TCP + TLS 1.3 cost about 200 ms before the first request byte — which is why connection reuse, TFO and QUIC matter.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Reliable synchronization of both ISNs | Adds 1 RTT before data |
| Rejects stale duplicate SYNs | Half-open state enables SYN floods |
| Negotiates MSS, window scale, SACK | TIME_WAIT can exhaust ephemeral ports on busy clients |

## Key points to remember

- SYN -> SYN-ACK -> ACK; states CLOSED -> SYN_SENT -> ESTABLISHED (client), LISTEN -> SYN_RCVD -> ESTABLISHED (server).
- SYN and FIN consume one sequence number each; ack = ISN + 1.
- ISNs are random 32-bit numbers (RFC 6528).
- Three-way is the minimum to synchronize two sequence spaces and reject old duplicates.
- Teardown is 4 segments; the active closer enters TIME_WAIT for 2 x MSL.
- Many CLOSE_WAIT sockets = application not calling close(); many TIME_WAIT = many short connections on the active-close side.
- SYN flood exhausts the half-open backlog; SYN cookies make the server stateless until the final ACK.
- TFO (RFC 7413) sends data in the SYN using a cookie, saving 1 RTT.
- Core spec: RFC 9293 (2022), replacing RFC 793.

Reference: [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293)

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
