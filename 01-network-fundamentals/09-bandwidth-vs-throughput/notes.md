# Bandwidth vs Throughput

> Network Fundamentals · Topic 9

## Definition

| Term | Definition |
|---|---|
| **Bandwidth** | The **maximum** data rate a link or path can carry - its theoretical capacity (e.g. a 1 Gbps Ethernet port). In signal processing, bandwidth also means the range of frequencies (Hz) a channel uses; in networking it usually means bit rate capacity. |
| **Throughput** | The **actual** rate of successful data delivery measured over a period of time. Always less than or equal to bandwidth. |
| **Goodput** | The **useful application-level** data rate - throughput minus protocol overhead (headers), retransmissions, and duplicates. Goodput is less than or equal to throughput. |
| **Latency** | The time for a bit/packet to travel from source to destination (one-way), or **RTT** for a round trip. Measured in ms. |
| **Jitter** | Variation in latency between packets. |

Analogy: bandwidth is the **width of a highway** (number of lanes), throughput is the **number of cars that actually pass per hour**, and latency is **how long one car takes** to reach the destination.

## Units

| Unit | Value |
|---|---|
| 1 Kbps | 1,000 bits per second |
| 1 Mbps | 1,000,000 bits per second |
| 1 Gbps | 10^9 bits per second |
| 1 MB/s (megabyte per second) | 8 Mbps |

- Network rates use **bits** (lower-case b) and **decimal** prefixes. File sizes are usually in **bytes** (upper-case B), often binary (1 MiB = 1,048,576 bytes).
- A "100 Mbps" connection downloads at most about **12.5 MB/s**.

## How it works (why throughput is lower than bandwidth)

1. Data is split into segments/packets; each carries headers (Ethernet 14 B + FCS 4 B, IP 20 B, TCP 20 B+) - so not every bit is payload.
2. Physical layer adds preamble (8 B) and inter-frame gap (12 B) per Ethernet frame.
3. Sender is limited by TCP's **receive window** (flow control) and **congestion window** (congestion control).
4. Each window of data needs an acknowledgment, so **RTT** limits how fast the window can be refilled.
5. Packet loss causes retransmissions and congestion window reduction.
6. The slowest link on the path (the **bottleneck**) caps the end-to-end throughput.
7. Measured throughput = total bits successfully delivered / time taken.

## Key concepts / types

### Bandwidth vs Throughput vs Latency

| Aspect | Bandwidth | Throughput | Latency |
|---|---|---|---|
| Meaning | Maximum capacity | Actual delivered rate | Delay |
| Unit | bps | bps | ms |
| Nature | Theoretical / fixed per link | Practical / varies with conditions | Varies with distance, queuing |
| Depends on | Medium, technology, plan | Bandwidth, latency, loss, congestion, protocol, hardware | Propagation, transmission, queuing, processing delay |
| Analogy | Pipe diameter | Water actually flowing | Time for water to reach the end |
| Measured with | Link spec / interface speed | iperf3, speed tests, SNMP counters | ping, traceroute |

### Components of delay (latency)

| Delay | Formula / cause |
|---|---|
| Transmission delay | Packet size / bandwidth (L / R) |
| Propagation delay | Distance / signal speed (about 2 x 10^8 m/s in fiber) |
| Queuing delay | Waiting in router buffers (congestion) |
| Processing delay | Header processing, lookup, checksum |

### Bandwidth-Delay Product (BDP)

**BDP = Bandwidth x RTT** = the amount of data "in flight" needed to keep the pipe full.

- If the TCP window is smaller than the BDP, the link is under-utilized.
- Max TCP throughput approx **Window size / RTT**.
- Networks with high BDP are called **Long Fat Networks (LFNs)**; TCP window scaling (RFC 7323) allows windows up to 1 GB instead of 64 KB.

### Factors that reduce throughput

| Factor | Effect |
|---|---|
| High latency (RTT) | Window/RTT limit, slow start takes longer |
| Packet loss | Retransmissions, congestion window cut |
| Congestion / queuing | Higher delay, drops |
| Protocol overhead | Headers, ACKs, encryption |
| Small TCP window / no window scaling | Cannot fill high-BDP path |
| Bottleneck link | End-to-end limited by slowest hop |
| Half-duplex / collisions / Wi-Fi interference | Shared medium, retries |
| End-host limits | CPU, disk I/O, NIC, application design |
| Rate limiting / shaping | ISP or QoS caps |

## Real-world example (worked numbers)

**Scenario**: a 100 Mbps link, RTT = 50 ms, default TCP window 64 KB (65,535 bytes) without window scaling.

1. **BDP** = 100 x 10^6 bit/s x 0.050 s = 5,000,000 bits = **625,000 bytes (about 610 KiB)**.
2. **Max throughput with 64 KB window** = 65,535 x 8 / 0.050 = 524,280 / 0.05 = **about 10.5 Mbps**. Only about 10% of the bandwidth is used.
3. **Window needed** to fill the link = BDP = about 625 KB -> needs TCP window scaling.
4. **Goodput** example: with 1500-byte MTU, TCP payload (MSS) = 1460 B. On the wire each frame is 1500 + 14 (Ethernet header) + 4 (FCS) + 8 (preamble) + 12 (inter-frame gap) = 1538 B. Efficiency = 1460 / 1538 = **about 94.9%**. So on a fully-utilized 100 Mbps link, max TCP goodput is approx **94.9 Mbps**.
5. **Transfer time**: a 500 MB file at an achieved throughput of 80 Mbps -> 500 x 8 = 4000 Mb / 80 Mbps = **50 seconds** (plus latency of setup).

Measuring: `iperf3 -c server -t 30` (throughput), `ping server` (RTT), `iperf3 -u -b 50M` (UDP with loss and jitter).

## Advantages / Disadvantages of increasing bandwidth

| More bandwidth helps when | More bandwidth does NOT help when |
|---|---|
| Link is saturated (high utilization) | Bottleneck is latency (chatty apps, small windows) |
| Many parallel users/flows | Loss from bad Wi-Fi or faulty cable |
| Large bulk transfers | Server/CPU/disk is the bottleneck |

## Key points to remember

- Bandwidth = capacity (max), throughput = actual, goodput = useful data only. Goodput <= throughput <= bandwidth.
- Latency is delay, not speed; a high-bandwidth satellite link can still feel slow.
- 1 byte = 8 bits; 100 Mbps approx 12.5 MB/s.
- BDP = bandwidth x RTT = data in flight to fill the pipe.
- TCP throughput <= window / RTT. Without window scaling, max window is 65,535 bytes.
- Mathis approximation: TCP throughput approx MSS / (RTT x sqrt(loss rate)) (times a constant around 1.22) - loss and RTT hurt badly.
- End-to-end throughput is limited by the bottleneck link.
- Tools: `iperf3`, `ping`, `traceroute`, speedtest, SNMP interface counters.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
