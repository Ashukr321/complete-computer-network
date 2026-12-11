# TCP Timers

> Transport Layer (OSI Layer 4) · Topic 5

## Definition

TCP is a reliable protocol running over an unreliable network (IP). It uses a set of **timers** to decide *when* to act in the absence of an event: when to retransmit a lost segment, when to probe a closed receive window, when to check if an idle peer is still alive, and how long to linger after closing a connection.

The main TCP timers are:

| Timer | Purpose | Typical value |
|-------|---------|---------------|
| Retransmission (RTO) timer | Retransmit a segment if its ACK does not arrive in time | Computed from RTT; min 1 s (RFC 6298), Linux uses 200 ms min |
| Persistence timer | Probe the receiver when it advertised a zero window | Starts at RTO, backs off exponentially up to ~60 s |
| Keepalive timer | Detect dead peers on idle connections | 2 hours idle (default), then 9 probes every 75 s |
| TIME_WAIT (2MSL) timer | Linger after active close | 2 x MSL (MSL = 30 s to 2 min; Linux fixed at 60 s total) |
| FIN_WAIT_2 timer | Avoid waiting forever for peer's FIN | Linux `tcp_fin_timeout` = 60 s |
| Delayed-ACK timer | Wait briefly to piggyback/coalesce ACKs | 40 ms (Linux min) up to 200 ms; must be < 500 ms (RFC 1122) |

## How it works

### 1. Retransmission timer (RFC 6298)

1. When a segment carrying data is sent and no timer is running, start the RTO timer.
2. Measure the **round-trip time (RTT)** sample `R` for segments that are ACKed.
3. Update the smoothed estimates:

```text
First sample:
  SRTT   = R
  RTTVAR = R / 2
  RTO    = SRTT + max(G, 4 * RTTVAR)

Subsequent samples (alpha = 1/8, beta = 1/4):
  RTTVAR = (1 - beta) * RTTVAR + beta * |SRTT - R|
  SRTT   = (1 - alpha) * SRTT + alpha * R
  RTO    = SRTT + max(G, 4 * RTTVAR)       (G = clock granularity)
  RTO    = max(RTO, 1 second)               (RFC 6298 recommendation)
```

4. If the timer expires: retransmit the earliest unACKed segment, **double the RTO** (exponential backoff, capped e.g. at 60 s or 120 s), restart the timer. Congestion control also resets `cwnd` to 1 MSS.
5. When an ACK for new data arrives, restart the timer (or stop it if nothing is outstanding).

**Karn's algorithm:** do **not** take RTT samples from retransmitted segments, because you cannot tell whether the ACK belongs to the original or the retransmission (retransmission ambiguity). Keep the backed-off RTO until a non-retransmitted segment is ACKed. The TCP Timestamps option (RFC 7323) removes this ambiguity by echoing the send time.

### 2. Persistence timer

1. Receiver advertises `rwnd = 0` (its buffer is full). Sender stops sending.
2. Later the receiver sends a window update, but that pure ACK is **not reliably delivered** (ACKs are not ACKed). If it is lost, both sides wait forever: deadlock.
3. To prevent this, the sender starts the **persistence timer** when it sees a zero window.
4. On expiry it sends a **zero-window probe** (1 byte of data, or a segment with an old sequence number) forcing the receiver to reply with its current window.
5. Probe interval backs off exponentially (bounded, e.g. 5 s to 60 s). Unlike retransmission, TCP never gives up purely because the window stays zero (Linux does cap with `tcp_retries2` for unanswered probes).

### 3. Keepalive timer

1. Optional (enabled per socket via `SO_KEEPALIVE`), defined in RFC 1122.
2. After the connection has been idle for `tcp_keepalive_time` (default **7200 s**), send a probe (ACK with seq = SND.NXT - 1, no data).
3. If no response, resend every `tcp_keepalive_intvl` (**75 s**) up to `tcp_keepalive_probes` (**9**) times.
4. No reply -> connection declared dead, socket gets `ETIMEDOUT`. An RST reply -> peer rebooted, connection reset.

```bash
# Linux defaults
sysctl net.ipv4.tcp_keepalive_time    # 7200
sysctl net.ipv4.tcp_keepalive_intvl   # 75
sysctl net.ipv4.tcp_keepalive_probes  # 9
```

### 4. TIME_WAIT timer (2MSL)

1. The side that sends the **first FIN (active closer)** enters TIME_WAIT after ACKing the peer's FIN.
2. It stays there for **2 x MSL** (Maximum Segment Lifetime).
3. Reasons:
   - **Reliable termination:** if the final ACK is lost, the peer retransmits its FIN; we must still be around to re-ACK it (otherwise peer gets RST).
   - **Prevent old duplicates:** ensure any delayed segments from this connection die in the network before the same 4-tuple (src IP, src port, dst IP, dst port) is reused.

### 5. FIN_WAIT_2 timer

After the active closer's FIN is ACKed, it is in FIN_WAIT_2 waiting for the peer's FIN. If the peer never closes (crashed or buggy), the socket would hang forever. If the application has fully closed the socket (orphaned), Linux kills it after `tcp_fin_timeout` (60 s).

### 6. Delayed-ACK timer (RFC 1122, RFC 5681)

1. Receiver does not ACK every segment immediately; it waits up to the delayed-ACK timeout hoping to piggyback the ACK on outgoing data or ACK two segments at once.
2. Must ACK at least every **second full-sized segment** and within **500 ms**.
3. Interacts badly with **Nagle's algorithm** on the sender: sender holds a small write waiting for an ACK, receiver holds the ACK waiting for more data, adding ~40-200 ms latency. Fix: `TCP_NODELAY` (disable Nagle) or `TCP_QUICKACK` on Linux.

## Key concepts / types

| Timer | Started when | Action on expiry | Side |
|-------|--------------|------------------|------|
| Retransmission | Data segment sent | Retransmit, RTO x 2, cwnd = 1 MSS | Sender |
| Persistence | Zero window received | Send window probe | Sender |
| Keepalive | Connection idle | Send keepalive probe | Either (if enabled) |
| TIME_WAIT | Active close completes | Free the socket / 4-tuple | Active closer |
| FIN_WAIT_2 | Our FIN ACKed, peer FIN pending | Close orphaned socket | Active closer |
| Delayed ACK | In-order data received | Send pure ACK | Receiver |

| Term | Meaning |
|------|---------|
| RTT | Time from sending a segment to receiving its ACK |
| SRTT | Smoothed (EWMA) RTT |
| RTTVAR | Smoothed RTT deviation |
| RTO | Retransmission timeout |
| MSL | Max time a segment can live in the network (RFC 793 suggests 2 min) |
| Spurious retransmission | Retransmitting a segment that was only delayed, not lost |

## Real-world example

- A busy HTTP client opening many short connections to the same server ends up with thousands of sockets in TIME_WAIT and can run out of ephemeral ports (`EADDRNOTAVAIL`). Fixes: connection pooling / HTTP keep-alive, `net.ipv4.tcp_tw_reuse=1` (outgoing connections, needs timestamps), or let the server not be the active closer.
- A load balancer drops idle connections after 350 s, but the OS keepalive starts at 7200 s, so apps see broken connections. Fix: set keepalive at socket level, e.g. Node.js `socket.setKeepAlive(true, 60000)`, or app-level pings.
- Interactive protocols (Redis, gaming, SSH) set `TCP_NODELAY` to avoid the Nagle + delayed-ACK stall.

## Advantages / Disadvantages

| Advantage | Disadvantage |
|-----------|--------------|
| Adaptive RTO works across LAN (us) and satellite (hundreds of ms) | Bad RTT estimate -> spurious retransmits or slow recovery |
| Exponential backoff avoids worsening congestion | Backoff makes recovery after outages slow |
| Persistence timer prevents zero-window deadlock | Keepalive defaults (2 h) are too slow for most apps |
| TIME_WAIT guarantees clean shutdown | TIME_WAIT consumes ports/memory on busy clients |
| Delayed ACK halves ACK traffic | Adds latency, especially with Nagle |

## Key points to remember

- RTO = SRTT + 4 x RTTVAR, min 1 s per RFC 6298; alpha = 1/8, beta = 1/4.
- On timeout: retransmit, double RTO (exponential backoff), cwnd -> 1 MSS.
- Karn's algorithm: ignore RTT samples of retransmitted segments; keep backed-off RTO.
- Fast retransmit (3 duplicate ACKs) usually recovers losses *before* the RTO fires.
- Persistence timer solves the lost-window-update deadlock with zero-window probes.
- Keepalive: 7200 s idle, 75 s interval, 9 probes (Linux defaults); off unless `SO_KEEPALIVE`.
- TIME_WAIT = 2MSL, only on the active closer; protects against lost final ACK and stale duplicates.
- FIN_WAIT_2 timeout (Linux 60 s) cleans up orphaned half-closed sockets.
- Delayed ACK: at most 500 ms, ACK every 2nd full segment; disable Nagle with `TCP_NODELAY`.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
