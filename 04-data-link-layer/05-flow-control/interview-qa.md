# Flow Control — Interview Questions & Answers

## Basic

### Q1. What is flow control?
A mechanism that stops a fast sender from overwhelming a slow receiver by limiting the amount of unacknowledged data in flight, based on the receiver's buffer capacity. It is done at the data link and transport layers.

### Q2. Flow control vs congestion control?
Flow control protects the receiver (TCP `rwnd` advertised by the receiver). Congestion control protects the network (TCP `cwnd` computed by the sender from loss/delay). TCP sends at most `min(rwnd, cwnd)`.

### Q3. How does Stop-and-Wait work?
The sender sends one frame and waits for its ACK before sending the next. Simple, but the link is idle for a full round trip per frame.

### Q4. What is ARQ?
Automatic Repeat reQuest: error control that uses ACKs, timeouts and sequence numbers to retransmit lost or corrupted frames. Types: Stop-and-Wait ARQ, Go-Back-N ARQ, Selective Repeat ARQ.

### Q5. What is a sliding window?
A range of sequence numbers the sender may transmit without waiting for ACKs. As ACKs arrive the window slides forward, allowing pipelining and better link utilization.

## Intermediate

### Q6. Derive the efficiency of Stop-and-Wait.
One cycle = `Tt + 2Tp` (frame transmission + round trip), useful time = `Tt`. So `η = Tt/(Tt + 2Tp) = 1/(1 + 2a)`, where `a = Tp/Tt`. Example: `Tt = 1 ms`, `Tp = 10 ms` gives `η = 1/21 ≈ 4.8%`.

### Q7. Why does Stop-and-Wait ARQ need sequence numbers if only one frame is outstanding?
If an ACK is lost, the sender retransmits the same frame after timeout. Without a sequence number the receiver can't tell the duplicate from a new frame and would deliver it twice. One bit (0/1) is enough.

### Q8. Go-Back-N vs Selective Repeat?
| | GBN | SR |
|---|---|---|
| Sender / receiver window | `2^m − 1` / 1 | `2^(m−1)` / `2^(m−1)` |
| On loss resend | Lost + all following | Only lost |
| Receiver buffering | None | Out-of-order frames |
| ACK | Cumulative | Individual/NAK |
GBN is simpler; SR wastes less bandwidth on lossy links.

### Q9. Why is the GBN window `2^m − 1` and not `2^m`?
With `m = 2` (seq 0–3) and window 4: sender sends 0,1,2,3; all ACKs are lost; receiver now expects 0 again. The sender times out and resends old frame 0, which the receiver wrongly accepts as a new frame 0. With window 3 the receiver expects 3, so the old 0 is rejected.

### Q10. Why is the SR window `2^(m−1)`?
Receiver also has a window. If sender + receiver windows exceed the sequence space, after lost ACKs the receiver's new window overlaps sequence numbers of the old one and accepts a retransmitted old frame as new. Keeping each at half the space prevents overlap.

## Advanced

### Q11. A link has bandwidth 1 Mbps, frame 1000 bits, one-way propagation 20 ms. What window size gives 100% utilization and how many sequence bits for GBN and SR?
`Tt = 1 ms`, `Tp = 20 ms`, `a = 20`, so `N >= 1 + 2a = 41`. GBN: `2^m − 1 >= 41` -> `m = 6` (window up to 63). SR: `2^(m−1) >= 41` -> `m = 7`.

### Q12. A file transfer over a 1 Gbps, 80 ms RTT path only reaches ~6.5 Mbps. Why?
Throughput is limited to `window / RTT`. With a 64 KB window and no window scaling: `65535 × 8 / 0.08 ≈ 6.5 Mbps`. The bandwidth-delay product is `1 Gbps × 0.08 s = 10 MB`. Fix: enable TCP window scaling and larger socket buffers (Linux `tcp_rmem`/`tcp_wmem` autotuning).

### Q13. What is a TCP zero window and how do you diagnose it?
The receiver advertises `Window = 0` because its buffer is full (the application isn't reading fast enough). The sender pauses and sends periodic window probes. In Wireshark look for "TCP ZeroWindow" and "ZeroWindowProbe"; the fix is usually on the receiving app or host resources, not the network.

### Q14. What is silly window syndrome and how is it avoided?
Sender or receiver works in tiny segments (e.g. receiver advertises 1 byte as soon as it frees 1 byte), wasting bandwidth on headers. Avoided by Nagle's algorithm on the sender, and by the receiver delaying window updates until it can advertise at least one MSS or half its buffer (Clark's solution), plus delayed ACKs.

### Q15. Which ARQ scheme does TCP use?
A hybrid. Basic TCP uses cumulative ACKs and a single retransmission timer like Go-Back-N, but receivers buffer out-of-order segments, and with **SACK** (RFC 2018) the sender retransmits only the missing ranges like Selective Repeat. Fast retransmit triggers on 3 duplicate ACKs.
