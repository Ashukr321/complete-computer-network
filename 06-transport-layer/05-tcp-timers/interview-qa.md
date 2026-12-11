# TCP Timers — Interview Questions & Answers

## Basic

### Q1. Which timers does TCP use?
- **Retransmission (RTO)** - resend unACKed data.
- **Persistence** - probe a zero receive window.
- **Keepalive** - detect dead idle peers.
- **TIME_WAIT (2MSL)** - linger after active close.
- **FIN_WAIT_2** - clean up when the peer never sends FIN.
- **Delayed ACK** - wait briefly before sending a pure ACK.

### Q2. What is RTO and why is it not a fixed value?
RTO is how long the sender waits for an ACK before retransmitting. RTT varies hugely (sub-millisecond LAN vs 600 ms satellite) and changes over time with queueing, so TCP computes it adaptively: `RTO = SRTT + 4 * RTTVAR`, with a minimum of 1 s per RFC 6298.

### Q3. What happens when the retransmission timer expires?
The sender retransmits the oldest unacknowledged segment, doubles the RTO (exponential backoff), restarts the timer and, for congestion control, sets `ssthresh = max(FlightSize/2, 2*MSS)` and `cwnd = 1 MSS` (back to slow start).

### Q4. Why does TIME_WAIT exist?
1. To re-ACK the peer's FIN if our final ACK is lost.
2. To let stale segments of the old connection expire (2 x MSL) before the same 4-tuple is reused, so they are not mistaken for data of a new connection.

### Q5. What is the keepalive timer and its default values on Linux?
An optional timer (`SO_KEEPALIVE`) that sends probes on an idle connection. Linux defaults: 7200 s idle before first probe, 75 s between probes, 9 probes before declaring the peer dead (~2 h 11 min total).

## Intermediate

### Q6. Explain Karn's algorithm.
When a segment is retransmitted and then ACKed, the sender cannot tell which transmission the ACK refers to. Karn's algorithm says: do not use RTT samples from retransmitted segments, and keep the backed-off RTO until an ACK arrives for a segment that was sent only once. TCP Timestamps (RFC 7323) solve the ambiguity directly.

### Q7. Why is the persistence timer needed? Couldn't the receiver just send a window update?
It does, but a window update is a pure ACK, and ACKs are not acknowledged or retransmitted. If it is lost, the sender waits for an update and the receiver waits for data - a deadlock. The persistence timer makes the sender periodically send a zero-window probe so the receiver must answer with its current window.

### Q8. How do Nagle's algorithm and delayed ACK interact badly?
Nagle holds a small write until outstanding data is ACKed. Delayed ACK holds the ACK up to 40-200 ms waiting for more data. With a write-write-read pattern (e.g. header then body) both wait on each other, adding a delay per request. Fix: `TCP_NODELAY`, write the whole message in one call, or `TCP_QUICKACK`.

### Q9. Which side ends up in TIME_WAIT and why does it matter for servers?
The **active closer** (first to send FIN). If a server closes connections first (e.g. HTTP/1.0 style), the server accumulates TIME_WAIT sockets. These do not block the listening port, but on clients/proxies making many outbound connections they consume ephemeral ports.

### Q10. Fast retransmit vs RTO retransmit?
| | Fast retransmit | RTO retransmit |
|-|-----------------|----------------|
| Trigger | 3 duplicate ACKs | Timer expiry |
| Speed | ~1 RTT | >= RTO (often 1 s+) |
| cwnd effect | Halved (fast recovery) | Reset to 1 MSS |
| Signal | Mild congestion (later data arriving) | Severe loss or tail loss |

## Advanced

### Q11. A service doing many outbound HTTP calls fails with `EADDRNOTAVAIL`. Diagnose.
`ss -tan state time-wait | wc -l` likely shows tens of thousands of TIME_WAIT sockets exhausting the ephemeral port range (`ip_local_port_range`). Fixes in order of preference: reuse connections (HTTP keep-alive / connection pool), widen the port range, enable `net.ipv4.tcp_tw_reuse=1` (safe for outbound with timestamps). Avoid `SO_LINGER` with 0 timeout (sends RST) and the removed `tcp_tw_recycle`.

### Q12. Connections through a cloud load balancer randomly break after idle periods. What's going on?
NAT/LB devices drop idle flow state (e.g. 350 s on AWS NAT gateway, configurable idle timeout on ALB/ELB). OS keepalive starts at 2 hours, too late. The next write gets an RST or hangs. Fix: enable keepalive with a shorter idle time than the middlebox timeout (`setKeepAlive(true, 60000)`, or `TCP_KEEPIDLE`), or application-level heartbeats (HTTP/2 PING, WebSocket ping).

### Q13. Compute RTO: SRTT = 100 ms, RTTVAR = 20 ms, new sample R = 140 ms.
```text
RTTVAR = 0.75*20 + 0.25*|100 - 140| = 15 + 10 = 25 ms
SRTT   = 0.875*100 + 0.125*140    = 87.5 + 17.5 = 105 ms
RTO    = 105 + 4*25 = 205 ms  -> clamped to 1 s by RFC 6298 (Linux min 200 ms -> 205 ms)
```
Note RTTVAR is updated using the *old* SRTT.

### Q14. Why can TIME_WAIT be 2MSL and not just 1MSL?
The final ACK may take up to 1 MSL to reach the peer; if it is lost, the peer's retransmitted FIN may take up to another MSL to come back. 2MSL covers that full round trip and guarantees any duplicates in either direction have expired.

### Q15. A sender sees its RTO grow to 60 s and connections stall for a minute. What would you look at?
Repeated timeouts mean backoff kept doubling: check packet loss on the path (`ss -ti` shows `rto`, `retrans`, `backoff`), a blackholed path MTU (large segments dropped, ICMP blocked - enable PMTU probing `tcp_mtu_probing`), middlebox dropping packets, or the receiver being unreachable. `tcp_retries2` (default 15) controls how long until the connection is aborted (~15 min).
