# Network Performance Metrics

> Network Fundamentals · Topic 12

Related: [Bandwidth vs Throughput](../09-bandwidth-vs-throughput/notes.md) · [Data Propagation and Types](../08-data-propagation-and-types/notes.md) · [Jitter](../10-jitter/notes.md) · [Packet Switching](../../05-network-layer/11-packet-switching/notes.md)

## Definition

**Network performance metrics** are quantitative measures of how well a network moves data: how much (bandwidth, throughput, goodput), how fast (latency, RTT), how consistently (jitter), how reliably (packet loss) and how efficiently (utilization). They are used for capacity planning, SLA definitions, protocol design (window sizes) and troubleshooting.

## How it works

To analyse a path's performance:

1. Identify the link rates **R** and the **bottleneck** (smallest R on the path).
2. Compute per-hop delay = processing + queuing + transmission (L/R) + propagation (d/s).
3. Sum over hops for one-way delay; double the propagation part (plus ACK time) for **RTT**.
4. Compute the **bandwidth-delay product** to know how much data must be "in flight" to fill the pipe.
5. Compare the protocol's window to the BDP to get **utilization/efficiency**.
6. Measure **throughput, goodput, jitter and loss** in practice (iperf, ping, mtr, Wireshark) and compare with theory.

## Key concepts / types

### Summary table

| Metric | Meaning | Unit | Formula / note |
|---|---|---|---|
| **Bandwidth** | Maximum data rate a link can carry (capacity) | bps | Fixed by medium/technology |
| **Throughput** | Actual rate of successful delivery | bps | Data delivered / time; ≤ bottleneck bandwidth |
| **Goodput** | Useful application data rate (excluding headers and retransmissions) | bps | Useful bits / time; ≤ throughput |
| **Transmission delay** | Time to push all bits of a packet onto the link | s | Tt = L / R |
| **Propagation delay** | Time for a bit to travel the medium | s | Tp = d / s (s ≈ 2×10^8 m/s in copper/fibre) |
| **Queuing delay** | Waiting in router buffers | s | Depends on traffic intensity |
| **Processing delay** | Header check, lookup, checksum | s | Microseconds in modern routers |
| **RTT** | Time for a packet to go and its reply to return | s | ≈ 2·Tp + transmission + queuing (both ways) |
| **Bandwidth-delay product** | Bits that fit "in the pipe" | bits | BDP = R × RTT (or R × one-way delay) |
| **Utilization / efficiency** | Fraction of time link carries useful data | % | Stop-and-wait η = 1 / (1 + 2a), a = Tp / Tt |
| **Jitter** | Variation in packet delay | ms | Mean of abs(D(i) − D(i−1)) |
| **Packet loss** | Fraction of packets not delivered | % | (sent − received) / sent |
| **Traffic intensity** | Load relative to capacity | none | ρ = L·λ / R |

### 1. Bandwidth, throughput and goodput

- End-to-end throughput is limited by the **bottleneck link**: throughput = min(R1, R2, ..., RN).
- **Example (throughput):** a 10 MB (10 × 10^6 B = 80 × 10^6 bits) file takes 10 s → throughput = 80 Mb / 10 s = **8 Mbps**.
- **Example (bottleneck):** server link 100 Mbps, core 1 Gbps, home link 20 Mbps → max throughput = **20 Mbps**.
- **Example (goodput):** TCP over Ethernet with 1500 B MTU. Payload per frame = 1500 − 20 (IP) − 20 (TCP) = 1460 B. Wire bytes per frame = 1500 + 14 (header) + 4 (FCS) + 8 (preamble+SFD) + 12 (inter-frame gap) = 1538 B. Goodput efficiency = 1460 / 1538 = **94.9%** → on 100 Mbps the best possible goodput ≈ **94.9 Mbps**. Retransmissions lower it further.

### 2. Latency components

Total nodal delay: **d_nodal = d_proc + d_queue + d_trans + d_prop**

**Example:** L = 1500 B = 12,000 bits, R = 100 Mbps, distance 3000 km, s = 2×10^8 m/s, queuing 2 ms, processing 0.05 ms.

- Tt = 12,000 / 100×10^6 = **0.12 ms**
- Tp = 3×10^6 / 2×10^8 = **15 ms**
- Total = 0.05 + 2 + 0.12 + 15 = **17.17 ms**

Transmission vs propagation: Tt depends on **packet size and link rate**, not distance; Tp depends on **distance and medium**, not packet size. Analogy: Tt = time for a 10-car caravan to pass the toll booth; Tp = time to drive to the next booth.

### 3. RTT

RTT = time from sending a packet until its response arrives. For a small request/response on one link: RTT ≈ Tt(data) + 2·Tp + Tt(ACK) (ACK time often negligible).

**Example:** Tp = 15 ms one way, small packets → RTT ≈ **30 ms**. A TCP connection needs 1 RTT for the handshake before data; fetching a small object over a new TCP connection ≈ 2 RTT + Tt(object).

### 4. Bandwidth-delay product (BDP)

BDP = R × RTT = maximum unacknowledged data needed to keep the link fully busy.

**Example:** R = 100 Mbps, RTT = 50 ms → BDP = 100×10^6 × 0.05 = **5×10^6 bits = 625,000 B (≈ 610 KiB)**.

If the TCP window is only 65,535 B (no window scaling), max throughput = window / RTT = 65,535 × 8 / 0.05 = **10.49 Mbps**, about 10% of the link. Fix: TCP window scaling (RFC 7323) to allow windows ≥ BDP.

### 5. Utilization / efficiency (stop-and-wait and sliding window)

Let Tt = L/R and Tp = d/s, a = Tp / Tt.

- Stop-and-wait (one frame per RTT, ACK time ignored): **η = Tt / (Tt + 2Tp) = 1 / (1 + 2a)**
- Sliding window with window W frames: **η = W / (1 + 2a)** if W < 1 + 2a, else **η = 1** (100%)
- Effective throughput = η × R

**Example:** L = 1000 bits, R = 1 Mbps, Tp = 20 ms.

- Tt = 1000 / 10^6 = 1 ms; a = 20 / 1 = 20
- η = 1 / (1 + 40) = 1/41 = **2.44%** → throughput = 0.0244 × 1 Mbps ≈ **24.4 kbps**
- Window to reach 100%: W ≥ 1 + 2a = **41 frames** → needs ≥ 6 sequence-number bits (2^6 = 64) for Go-Back-N (window ≤ 2^k − 1 = 63).
- With W = 7: η = 7/41 = **17.1%**.

### 6. Jitter

Jitter = variation in delay between consecutive packets.

**Example:** one-way delays 20, 25, 22, 30 ms → differences 5, 3, 8 → mean jitter = 16 / 3 = **5.33 ms**.

RTP (RFC 3550) uses a smoothed estimate J = J + (|D| − J) / 16. Receivers use a **jitter buffer** (adds fixed delay to absorb variation). VoIP target: jitter < 30 ms, one-way delay < 150 ms, loss < 1%.

### 7. Packet loss

Loss % = (sent − received) / sent × 100. Example: 1000 sent, 985 received → **1.5%**.

Causes: buffer overflow (congestion), bit errors (FCS drop), TTL expiry, policing. TCP throughput drops sharply with loss. Mathis approximation: throughput ≈ (MSS / RTT) × (1.22 / √p).

**Example:** MSS = 1460 B, RTT = 100 ms, p = 0.01 → (11,680 / 0.1) × (1.22 / 0.1) = 116,800 × 12.2 ≈ **1.42 Mbps**, regardless of link bandwidth.

### 8. Traffic intensity and queuing

ρ = L·λ / R (often written La/R), where λ = average packet arrival rate (packets/s), L = bits per packet.

| ρ | Queuing delay |
|---|---|
| ρ ≈ 0 | Negligible |
| ρ → 1 | Grows very fast (nonlinear) |
| ρ > 1 | Queue grows without bound; packets dropped |

**Example:** L = 1000 bits, λ = 800 packets/s, R = 1 Mbps → ρ = 800,000 / 1,000,000 = **0.8**. Under the M/M/1 model, service rate μ = R/L = 1000 packets/s, average time in system T = 1 / (μ − λ) = 1 / 200 = **5 ms**.

**Little's law:** N = λ × T (average items in system = arrival rate × average time in system). Here N = 800 × 0.005 = **4 packets** (matches M/M/1 N = ρ/(1 − ρ) = 0.8/0.2 = 4).

### 9. Performance of circuit vs packet switching

**Circuit switching:** time = setup + L / R_circuit + Tp. No queuing once set up, but reserved capacity is wasted when idle.

**Example:** 640,000-bit file, 1.536 Mbps link divided into 24 TDM slots (64 kbps each), setup 500 ms → 640,000 / 64,000 = 10 s → total **10.5 s**.

**Packet switching, store-and-forward:** each router must receive the whole packet before forwarding.

- One packet over N links (ignoring propagation, queuing): **delay = N · L / R**
- P packets over N links: **delay = (N + P − 1) · L / R** (pipelining)

**Example:** 1 Mb message, 3 links of 2 Mbps.

- As one packet: 3 × (10^6 / 2×10^6) = 3 × 0.5 = **1.5 s**
- Split into 1000 packets of 1000 bits: L/R = 0.5 ms → (3 + 1000 − 1) × 0.5 ms = 1002 × 0.5 ms = **0.501 s** (headers ignored)

**Statistical multiplexing example:** 1 Mbps link, users need 100 kbps when active and are active 10% of the time. Circuit switching supports 10 users. Packet switching can support 35 users with P(more than 10 active at once) ≈ 0.0004.

| Aspect | Circuit switching | Packet switching |
|---|---|---|
| Setup delay | Yes | No |
| Delay variation (jitter) | Constant | Variable (queuing) |
| Bandwidth use | Reserved, wasted if idle | Shared on demand (statistical multiplexing) |
| Loss | None after setup (blocking instead) | Possible under congestion |
| Best for | Constant-rate voice | Bursty data |

## Real-world example

A video call from Delhi to London (about 6700 km): propagation ≈ 6.7×10^6 / 2×10^8 = 33.5 ms one way, but actual fibre paths are longer, so `ping` shows RTT ≈ 120–150 ms. A 100 Mbps home link may show 85–95 Mbps on a speed test (throughput), the call uses ~2 Mbps, and Wi-Fi interference raises jitter, which the app's jitter buffer absorbs at the cost of extra delay.

## Advantages / Disadvantages

| Metric focus | Good for | Limitation |
|---|---|---|
| Bandwidth | Capacity planning | Says nothing about actual delivery |
| Throughput / goodput | User experience for bulk transfer | Varies with time, TCP tuning, competing flows |
| Latency / RTT | Interactive apps, gaming | Single samples misleading; use percentiles |
| Jitter / loss | Real-time media | Need continuous measurement |

## Key points to remember

- Bandwidth ≥ throughput ≥ goodput.
- Tt = L/R (size and rate), Tp = d/s (distance and medium).
- Total delay = processing + queuing + transmission + propagation.
- BDP = R × RTT; window must be ≥ BDP for full utilization; throughput ≤ window/RTT.
- Stop-and-wait η = 1/(1 + 2a), a = Tp/Tt; sliding window η = min(1, W/(1 + 2a)).
- ρ = Lλ/R must stay < 1; delay explodes as ρ → 1.
- Little's law N = λT.
- Store-and-forward: N·L/R for one packet; (N + P − 1)·L/R for P packets.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
