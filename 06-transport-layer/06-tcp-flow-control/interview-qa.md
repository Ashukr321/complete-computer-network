# TCP Flow Control — Interview Questions & Answers

## Basic

### Q1. What is TCP flow control?
A receiver-driven mechanism that prevents the sender from overflowing the receiver's buffer. The receiver advertises a receive window (`rwnd`) in every segment, and the sender keeps the number of unacknowledged bytes at or below it. It is a byte-oriented sliding window.

### Q2. How does the receiver compute `rwnd`?
`rwnd = RcvBuffer - (LastByteRcvd - LastByteRead)`, i.e. the free space left in its receive buffer after subtracting data that has arrived but not yet been read by the application.

### Q3. How much new data can the sender send at any moment?
`effective window = min(rwnd, cwnd) - (LastByteSent - LastByteAcked)`. The term in brackets is the bytes already in flight.

### Q4. What is the difference between flow control and congestion control?
Flow control protects the **receiver** (window `rwnd`, set explicitly by the receiver in the header). Congestion control protects the **network** (window `cwnd`, inferred by the sender from loss, delay or ECN). The sender uses the minimum of both.

### Q5. What happens when the receiver advertises a window of zero?
The sender stops sending new data and starts the persist timer. On expiry it sends a zero window probe (usually 1 byte) to force the receiver to reply with its current window. Probing repeats with exponential backoff until the window opens.

## Intermediate

### Q6. Why is the persist timer needed at all? The receiver will send a window update.
A window update is a pure ACK, and TCP does not acknowledge ACKs, so if it is lost nobody retransmits it. The sender waits for an update and the receiver waits for data: deadlock. Periodic probes from the sender break it.

### Q7. What is the window scale option and why is it needed?
The Window field is 16 bits, so the window is capped at 65,535 bytes and throughput at `65,535 / RTT`. RFC 7323 adds a shift count `S` (0 to 14) exchanged only in SYN and SYN-ACK; the real window is `field x 2^S`, up to `65,535 x 2^14 = 1,073,725,440 B` (about 1 GiB). Both sides must send the option or scaling is off in both directions.

### Q8. What is Silly Window Syndrome and how is it prevented?
Exchanging tiny segments, e.g. 1 byte of data with 40 bytes of headers. Receiver-side cause (app reads slowly) is fixed by **Clark's solution**: advertise zero until at least `min(MSS, RcvBuffer/2)` is free. Sender-side cause (app writes tiny chunks) is fixed by **Nagle's algorithm**. **Delayed ACK** reduces tiny ACK traffic.

### Q9. Explain Nagle's algorithm.
If a full MSS of data is ready (and the window allows), send it. Otherwise, if there is no unACKed data in flight, send the small segment immediately. Otherwise buffer small writes until an ACK arrives or a full MSS accumulates. Result: at most one small segment outstanding per RTT.

### Q10. Why do Nagle's algorithm and delayed ACK interact badly, and what is `TCP_NODELAY`?
With a write-write-read pattern, the second small write is held by Nagle until the first is ACKed, while the receiver delays its ACK (40 to 200 ms) because it has no response to piggyback on until it gets the second write. Each request stalls for the delayed-ACK timeout. `TCP_NODELAY` disables Nagle so small segments are sent immediately; the cleaner fix is to send each message in one write.

## Advanced

### Q11. Receiver buffer is 8 KB. 6 KB has arrived in order and the app has read 2 KB. What is `rwnd`? If the sender has 1 KB in flight beyond the ACK point and `cwnd` = 10 KB, how much more can it send?
`rwnd = 8 - (6 - 2) = 4 KB`. Effective window `= min(4, 10) - 1 = 3 KB`. The sender can send 3 KB more.

### Q12. A link is 1 Gbit/s with 50 ms RTT. What window is needed to fill it, and what scale factor?
BDP `= 1e9 / 8 x 0.05 = 6,250,000 B`. `6,250,000 / 65,535 = 95.4`, so the multiplier must be at least 128 = `2^7`; shift `S = 7` gives `65,535 x 128 = 8,388,480 B`, which is enough. Without scaling the max throughput would be `65,535 x 8 / 0.05 = 10.5 Mbit/s`.

### Q13. A transfer between two data centres (RTT 40 ms, 10 Gbit/s link) never exceeds about 13 Mbit/s, with no retransmissions. Diagnose.
`65,535 x 8 / 0.04 = 13.1 Mbit/s`, which matches exactly, so the connection is stuck at an unscaled 64 KB window. With no loss it is not congestion. Check the SYN/SYN-ACK in a capture for the Window Scale option; a firewall or load balancer may strip it, or an application may set a tiny `SO_RCVBUF` (setting it before `connect`/`listen` also fixes the scale factor at handshake time). Also confirm `net.ipv4.tcp_window_scaling = 1` and `tcp_rmem` max is large enough.

### Q14. Wireshark shows repeated `[TCP ZeroWindow]` from a server and `[TCP ZeroWindowProbe]` from the client. Is the network the problem?
No. A zero window means the server's application is not reading from its socket fast enough (busy thread, blocked on a database, GC pause). The network is delivering fine. Fix the server's read loop, add capacity, or increase the receive buffer to absorb bursts.

### Q15. An RPC client sends a 50-byte header and a 100-byte body as two `send()` calls and sees about 40 ms extra latency per call on Linux, but not on loopback benchmarks with large messages. Why and how do you fix it?
Classic Nagle plus delayed-ACK stall: the body is held by Nagle until the header is ACKed, and the server delays its ACK (Linux min 40 ms) because it cannot reply yet. Fixes: build the full message and call `send()` once (or `writev`/`sendmsg`), set `TCP_NODELAY` on the client, or use `TCP_CORK`/`MSG_MORE` and uncork after the last part. `TCP_QUICKACK` on the server helps only temporarily because Linux can re-enter delayed-ACK mode.
