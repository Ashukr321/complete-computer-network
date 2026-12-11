# TCP Congestion Control — Interview Questions & Answers

## Basic

### Q1. What is network congestion and what is congestion collapse?
Congestion is when offered load exceeds the capacity of a link or router, so queues grow, delay rises and packets are dropped. Congestion collapse is the extreme case where retransmissions of dropped packets fill the network, so links are busy but useful throughput (goodput) is near zero, as happened on the Internet in 1986 (32 kbit/s dropped to 40 bit/s).

### Q2. What are `cwnd` and `ssthresh`?
`cwnd` is the sender-maintained congestion window: the max bytes in flight allowed by the network estimate. `ssthresh` is the slow start threshold: below it TCP grows `cwnd` exponentially (slow start), at or above it linearly (congestion avoidance). It is set to half the flight size on loss.

### Q3. Explain slow start. Why is it called slow?
`cwnd` starts small (1 MSS classically, 10 MSS today) and grows by 1 MSS per ACK, so it doubles every RTT. It is "slow" only compared with the pre-1988 behaviour of blasting a full receiver window immediately; the growth itself is exponential.

### Q4. What is AIMD?
Additive Increase, Multiplicative Decrease: in congestion avoidance `cwnd` grows by 1 MSS per RTT, and on a loss it is cut in half. It produces the sawtooth and is what makes competing flows converge to a fair share.

### Q5. What is fast retransmit?
When the sender receives 3 duplicate ACKs, it retransmits the missing segment immediately instead of waiting for the retransmission timeout. Three are required so that ordinary reordering (which produces one or two duplicates) does not trigger it.

## Intermediate

### Q6. Why does TCP react differently to a timeout than to 3 duplicate ACKs?
Duplicate ACKs prove later segments are still reaching the receiver, so the network is only mildly congested: halve `cwnd` and continue (fast recovery). A timeout means nothing is getting through and the ACK clock is lost: set `cwnd = 1 MSS` and slow start.

### Q7. Compare Tahoe, Reno and NewReno.
All have slow start, congestion avoidance and fast retransmit, and set `cwnd = 1` on timeout. On 3 dup ACKs **Tahoe** sets `cwnd = 1` and slow-starts; **Reno** does fast recovery (`cwnd = ssthresh + 3`, inflate per dup ACK, deflate to `ssthresh` on new ACK). Reno leaves recovery on the first new ACK, so multiple losses in one window often end in a timeout. **NewReno** treats a partial ACK as a sign of another hole, retransmits it and stays in recovery until all data outstanding at loss time is ACKed.

### Q8. How is CUBIC different from Reno?
CUBIC grows `cwnd` as a cubic function of time since the last loss, `W(t) = C(t - K)^3 + Wmax`, so growth is independent of RTT and much faster on high-BDP paths. It reduces by 30 % (beta = 0.7) instead of 50 %, is concave near the previous max and convex beyond it. It is the Linux default (RFC 9438) and the Windows default.

### Q9. How does BBR work and how is it different from loss-based algorithms?
BBR builds a model of the path: bottleneck bandwidth (max recent delivery rate) and RTprop (min RTT). It paces at roughly that bandwidth and keeps in-flight data near the BDP, periodically probing up for more bandwidth and down for a fresh min RTT. It does not treat loss as the primary signal, so it keeps queues short and performs well with random loss, but v1 can be unfair to CUBIC and cause retransmissions in shallow buffers.

### Q10. What is ECN and how does TCP use it?
Explicit Congestion Notification (RFC 3168). An AQM router marks packets with CE in the IP header instead of dropping them. The receiver echoes this with the ECE flag in TCP ACKs; the sender reduces `cwnd` once per window as if a loss happened and sets CWR. The flow backs off without losing packets or waiting for retransmissions.

## Advanced

### Q11. Reno: `ssthresh` = 8, `cwnd` starts at 1 MSS. Give `cwnd` for rounds 1 to 10 if 3 dup ACKs occur in round 7.
Rounds 1 to 4: 1, 2, 4, 8 (reached `ssthresh`). Rounds 5 to 7: 9, 10, 11 (congestion avoidance). In round 7 with `cwnd = 11`, 3 dup ACKs: `ssthresh = floor(11 / 2) = 5`, Reno resumes at `cwnd = 5`. Rounds 8 to 10: 5, 6, 7. (Tahoe would give 1, 2, 4 for rounds 8 to 10.)

### Q12. Using the Mathis formula, what throughput can a Reno flow get with MSS 1460 B, RTT 50 ms and 1 % loss?
`1.22 x 1460 / (0.05 x sqrt(0.01)) = 1781.2 / 0.005 = 356,240 B/s ~= 2.85 Mbit/s`. Even a gigabit link cannot help; reducing loss or RTT (or switching algorithm) is the only lever.

### Q13. How long does slow start take to reach a 1000-segment window from IW = 10 with RTT 80 ms, assuming no loss?
Doubling: 10, 20, 40, 80, 160, 320, 640, 1280, so it crosses 1000 after 7 RTTs (`log2(100) ~= 6.6`). `7 x 80 ms = 560 ms`. This is why short transfers on long paths rarely reach full speed and why larger IW and connection reuse matter.

### Q14. Users report a bulk transfer has a sawtooth throughput graph and the router's queue delay spikes to 500 ms during transfers. What is happening and how do you fix it?
Loss-based TCP (CUBIC/Reno) keeps increasing `cwnd` until the bottleneck buffer overflows, so an oversized drop-tail buffer fills completely (bufferbloat) before any loss signal; then all flows halve together. Fixes: enable AQM such as FQ-CoDel or CAKE on the bottleneck (drops/marks when sojourn time exceeds about 5 ms), enable ECN, or use a delay/model-based algorithm like BBR with `fq` pacing.

### Q15. How do you check and change the congestion control algorithm on a Linux server, and verify a connection is using it?
`sysctl net.ipv4.tcp_congestion_control` shows the default; `sysctl net.ipv4.tcp_available_congestion_control` lists loaded modules. Load and set BBR with `modprobe tcp_bbr` and `sysctl -w net.ipv4.tcp_congestion_control=bbr` (persist in `/etc/sysctl.d/`), ideally with `net.core.default_qdisc=fq`. Only new connections pick it up. Verify with `ss -ti dst <peer>`, which shows the algorithm name, `cwnd`, `ssthresh`, `rtt` and retransmits per socket. A single app can override it with `setsockopt(TCP_CONGESTION)`.
