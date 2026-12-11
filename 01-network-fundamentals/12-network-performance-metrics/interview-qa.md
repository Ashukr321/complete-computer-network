# Network Performance Metrics — Interview Questions & Answers

## Basic

### Q1. Bandwidth vs throughput vs goodput?
Bandwidth is the maximum capacity of a link (e.g. 100 Mbps). Throughput is the actual rate of successful delivery, limited by the bottleneck link, congestion and protocol behaviour. Goodput is the useful application data rate, excluding headers and retransmitted data. Always bandwidth ≥ throughput ≥ goodput.

### Q2. What are the four components of delay at a node?
Processing (header check, route lookup), queuing (waiting in buffers, depends on load), transmission (L/R, time to put bits on the link) and propagation (d/s, time for a bit to travel the medium). d_nodal = d_proc + d_queue + d_trans + d_prop.

### Q3. Transmission delay vs propagation delay?
Transmission delay L/R depends on packet size and link rate and is independent of distance. Propagation delay d/s depends on distance and signal speed (≈ 2×10^8 m/s in copper/fibre) and is independent of packet size. A 1500 B packet on 1 Gbps has Tt = 12 µs; across 2000 km Tp = 10 ms.

### Q4. What is RTT and how is it measured?
Round-trip time is the time from sending a packet until the reply comes back: roughly twice the one-way propagation delay plus transmission and queuing in both directions. Measured with `ping` (ICMP echo), TCP handshake timing, or TCP's own RTT estimator from ACKs.

### Q5. Define jitter and packet loss.
Jitter is the variation in packet delay (e.g. delays 20, 25, 22 ms give differences 5 and 3 ms, mean jitter 4 ms). Packet loss is the percentage of packets not delivered, caused by buffer overflow, bit errors or policing. Both matter most for real-time voice/video.

## Intermediate

### Q6. What is the bandwidth-delay product and why does it matter?
BDP = R × RTT, the amount of data in flight needed to keep the link busy. A sender must allow at least BDP of unacknowledged data. Example: 100 Mbps × 50 ms = 5 Mb = 625 KB. With a 64 KB TCP window, throughput is capped at 65,535 × 8 / 0.05 ≈ 10.5 Mbps, hence TCP window scaling.

### Q7. Derive stop-and-wait efficiency.
One frame is sent per cycle of Tt + 2Tp (ACK transmission ignored). Useful time is Tt, so η = Tt / (Tt + 2Tp) = 1 / (1 + 2a), where a = Tp/Tt. Example: Tt = 1 ms, Tp = 20 ms → a = 20 → η = 1/41 = 2.44%. Sliding window gives η = min(1, W/(1 + 2a)).

### Q8. What is traffic intensity and what happens as it approaches 1?
ρ = Lλ/R: average bits arriving per second divided by link rate. As ρ → 1 queuing delay grows very rapidly (nonlinearly); for ρ > 1 the queue grows without bound and packets are dropped. In an M/M/1 queue, average delay = (1/μ)/(1 − ρ), so ρ = 0.8 gives 5 times the service time.

### Q9. State Little's law with an example.
N = λT: average number in a system equals arrival rate times average time spent in it. Valid for any stable system regardless of distribution. Example: a router receives 800 packets/s and each spends 5 ms on average, so on average 800 × 0.005 = 4 packets are in the router.

### Q10. Why does packet switching with smaller packets reduce end-to-end delay?
Store-and-forward forces each router to receive a whole packet before forwarding. With one large packet over N links the delay is N·L/R. Splitting into P packets lets links work in parallel: (N + P − 1)·(L/P)/R. Example: 1 Mb over 3 links of 2 Mbps takes 1.5 s as one packet but 0.501 s as 1000 packets (ignoring headers). Too small packets increase header overhead, so there is an optimum.

## Advanced

### Q11. A satellite link has Tp = 270 ms, R = 10 Mbps, frames 1000 bytes. Find stop-and-wait efficiency and the window needed for full utilization.
Tt = 8000 / 10^7 = 0.8 ms. a = 270 / 0.8 = 337.5. η = 1 / (1 + 675) = 1/676 = 0.148%, i.e. about 14.8 kbps of useful throughput. To reach 100% the window must be ≥ 1 + 2a = 676 frames, needing at least 10 sequence bits for Go-Back-N (2^10 − 1 = 1023 ≥ 676).

### Q12. A 1 Gbps path has RTT 80 ms. What is the BDP, and what throughput does a 64 KB window give?
BDP = 10^9 × 0.08 = 8×10^7 bits = 10 MB. With a 65,535 B window, throughput ≤ 65,535 × 8 / 0.08 = 524,280 / 0.08 ≈ 6.55 Mbps, only 0.66% of the link. The receive window (with scaling) and the send buffer must be at least 10 MB to fill the pipe.

### Q13. Send an 8 Mb file over 2 links of 1 Mbps each. Compare circuit switching (200 ms setup) with packet switching using 1000-bit packets. Ignore propagation and headers.
Circuit: 0.2 + 8×10^6 / 10^6 = 0.2 + 8 = 8.2 s. Packet: P = 8000 packets, L/R = 1 ms, delay = (2 + 8000 − 1) × 1 ms = 8001 ms = 8.001 s. Packet switching is faster here because it has no setup and pipelining makes the second link add only one packet time. With per-packet headers or queuing, the gap would shrink.

### Q14. A user's speed test to a nearby server shows 940 Mbps on a 1 Gbps link, but a download from a server with 200 ms RTT gets only 20 Mbps. How do you troubleshoot?
Suspect the window-limited BDP. 1 Gbps × 0.2 s = 25 MB must be in flight. Check receive window and window scaling in a capture (Wireshark "calculated window size"), OS buffer limits (net.ipv4.tcp_rmem/wmem on Linux) and whether a middlebox strips the window-scale option. Also check loss: by Mathis, throughput ≈ (MSS/RTT)(1.22/√p), so with MSS 1460 B, RTT 0.2 s and p = 0.0001: 58,400 × 122 ≈ 7.1 Mbps, showing even tiny loss caps long-RTT throughput. Use a modern congestion control (BBR) or parallel streams if loss is unavoidable.

### Q15. A router interface averages 50 queued packets with an arrival rate of 10,000 packets/s. What is the average delay, and the utilization if R = 100 Mbps and packets are 1000 bytes?
Little's law: T = N / λ = 50 / 10,000 = 5 ms. Utilization ρ = Lλ/R = 8000 × 10,000 / 10^8 = 0.8 (80%). Sanity check: service time = 8000/10^8 = 80 µs, and M/M/1 predicts T = 80 µs / 0.2 = 0.4 ms, so the observed 5 ms means traffic is much burstier than Poisson (or the measurement includes bufferbloat), a cue to apply AQM such as CoDel or add capacity.
