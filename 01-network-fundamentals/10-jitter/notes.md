# Jitter

> Network Fundamentals · Topic 10

## Definition

**Jitter** (packet delay variation, PDV) is the **variation in packet delay** over time. If packets are sent every 20 ms but arrive 18 ms, 35 ms, 12 ms, 26 ms apart, the irregular spacing is jitter. It matters most for **real-time traffic** (VoIP, video calls, live streaming, online gaming), where data must be played out at a steady rate.

Formally (RFC 3393, IP Packet Delay Variation), jitter is the difference in one-way delay between selected packets of a stream.

## Latency vs jitter vs packet loss

| Metric | What it measures | Unit | Effect on a call |
|--------|------------------|------|------------------|
| Latency (delay) | Time for a packet to travel from sender to receiver (one-way or RTT) | ms | Talk-over, awkward pauses |
| Jitter | Variability of that delay between packets | ms | Choppy, robotic audio, frozen frames |
| Packet loss | Percentage of packets that never arrive (or arrive too late to use) | % | Gaps, clipped words, artifacts |
| Throughput / bandwidth | Data rate actually delivered | Mbps | Low resolution, buffering |

A link can have high latency but zero jitter (satellite with constant 600 ms), or low average latency but high jitter (congested Wi-Fi).

## How it works (where jitter comes from)

1. Sender emits packets at regular intervals (e.g. one RTP packet every 20 ms).
2. Each packet experiences delay = propagation + transmission + processing + **queuing**.
3. Propagation and transmission are roughly constant; **queuing delay varies** with competing traffic at each router/switch.
4. Packets may take different paths (load balancing, route changes) and arrive with different delays or out of order.
5. Receiver sees irregular inter-arrival times = jitter.

### Causes of jitter

| Cause | Explanation |
|-------|-------------|
| Network congestion | Queues build and drain at routers, delay fluctuates |
| Bufferbloat | Oversized buffers create long, variable queues |
| Wi-Fi / wireless | Contention, retransmissions at MAC layer, interference, roaming |
| Route changes / ECMP | Different paths with different delays |
| Lack of QoS | Voice packets wait behind large bulk transfer packets |
| Low-bandwidth links | Serialization delay of a 1500-byte packet on a slow link delays small voice packets |
| Device CPU load | Software routers, VPN encryption, host scheduling |

## Measuring jitter

### RFC 3550 (RTP/RTCP) interarrival jitter

For packets i-1 and i with RTP timestamps `S` (send time) and arrival times `R`:

```text
D(i-1, i) = (R_i - R_{i-1}) - (S_i - S_{i-1})     # change in transit time
J(i)      = J(i-1) + ( |D(i-1, i)| - J(i-1) ) / 16 # exponentially smoothed estimate
```

The receiver reports this value in RTCP Receiver Reports, so senders and monitoring tools can track it. The 1/16 gain smooths out noise.

Simple example (sent every 20 ms):

| Packet | Sent (ms) | Arrived (ms) | Transit (ms) | Change vs previous |
|--------|-----------|--------------|--------------|--------------------|
| 1 | 0 | 50 | 50 | - |
| 2 | 20 | 75 | 55 | 5 |
| 3 | 40 | 88 | 48 | 7 |
| 4 | 60 | 120 | 60 | 12 |

Mean absolute change = (5 + 7 + 12) / 3 = 8 ms of jitter.

Tools: `ping` (variation in RTT, `mdev` on Linux), `iperf3 -u` (reports jitter for UDP), `mtr`, Wireshark RTP stream analysis, VoIP monitoring (MOS scores).

```bash
iperf3 -c server.example -u -b 1M -t 10   # UDP test, output includes jitter and loss
ping -c 50 8.8.8.8                         # rtt min/avg/max/mdev
```

## Jitter buffer

A **jitter buffer** (de-jitter buffer, playout buffer) at the receiver holds incoming packets briefly, reorders them, and releases them at a steady rate.

| Type | Behavior | Pros | Cons |
|------|----------|------|------|
| Static (fixed) | Constant depth, e.g. 60 ms | Simple, predictable | Too small -> discards late packets; too big -> extra latency always |
| Adaptive (dynamic) | Grows/shrinks based on measured jitter, adjusts during silence or with time-stretching | Balances latency vs loss automatically | More complex, can cause brief artifacts when resizing |

Trade-off: a deeper buffer absorbs more jitter but **adds latency**. Packets arriving after their playout time are treated as **lost** (late loss), and the codec uses packet loss concealment (PLC).

## Effect on VoIP / video

- Audio: choppy, robotic or garbled voice; clipped syllables.
- Video: frozen frames, stutter, A/V desync, resolution drops when the app adapts.
- Gaming: rubber-banding, inconsistent hit registration.
- TCP apps (web, downloads) are mostly unaffected except via reduced throughput from RTT variance.

### Acceptable thresholds (common industry guidance, e.g. Cisco, ITU-T G.114)

| Metric | Target for good voice quality |
|--------|-------------------------------|
| One-way latency | < 150 ms (ITU-T G.114) |
| Jitter | < 30 ms |
| Packet loss | < 1% |
| MOS | >= 4.0 |

## Mitigation

1. **QoS**: classify and mark voice with DSCP **EF (46)** and video with AF41 (34); use priority/low-latency queuing (LLQ) so real-time packets bypass bulk queues.
2. **Traffic shaping / policing** and enough bandwidth headroom.
3. **Fight bufferbloat**: active queue management (fq_codel, CAKE).
4. **Wired over Wi-Fi**, Wi-Fi WMM (QoS), less contention.
5. **Adaptive jitter buffers** and robust codecs (Opus with FEC and PLC).
6. **Link fragmentation and interleaving (LFI)** on slow links.
7. Avoid congested VPNs; use SD-WAN path selection based on measured jitter.

## Real-world example

On a Zoom/Teams call over home Wi-Fi, a family member starts a large download. The router queue fills, voice packet delays swing between 20 and 200 ms, the adaptive jitter buffer grows to ~150 ms (adding latency) and still discards some late packets, so audio becomes choppy. Enabling SQM (fq_codel/CAKE) on the router or prioritizing DSCP EF traffic keeps jitter under 10 ms.

## Key points to remember

- Jitter = variation in delay, not the delay itself.
- Main cause: variable queuing delay from congestion; also Wi-Fi, route changes, bufferbloat.
- RFC 3550 jitter: smoothed mean of transit-time differences with gain 1/16, reported in RTCP.
- Jitter buffer converts jitter into fixed added latency; late packets count as lost.
- Targets: jitter < 30 ms, one-way latency < 150 ms, loss < 1%.
- Fix with QoS (DSCP EF 46, priority queuing), AQM, wired links, adaptive buffers.
- Real-time apps use UDP/RTP; retransmission (TCP) would worsen delay variation.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
