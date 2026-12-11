# TCP Congestion Control

> Transport Layer (OSI Layer 4) · Topic 7

Related: [Transport Layer](../01-transport-layer/notes.md) · [TCP Timers](../05-tcp-timers/notes.md) · [TCP Flow Control](../06-tcp-flow-control/notes.md) · [Packet Switching](../../05-network-layer/11-packet-switching/notes.md) · [ICMP](../../05-network-layer/09-icmp/notes.md)

## Definition

**Congestion** happens when the total load offered to a part of the network (a router's output link) exceeds its capacity. Router queues grow, delay rises, and when buffers overflow packets are dropped.

**TCP congestion control** is the sender-side algorithm that limits how much data a connection keeps in flight so that the network is not overloaded, while still using available bandwidth and sharing it fairly with other flows. The sender keeps a **congestion window (`cwnd`)**, and:

```text
bytes in flight <= min(cwnd, rwnd)
throughput      ~= min(cwnd, rwnd) / RTT
```

### Congestion collapse

In October 1986 throughput between LBL and UC Berkeley (400 yards, three hops) dropped from 32 kbit/s to 40 bit/s. Hosts retransmitted aggressively into full queues, so links carried mostly duplicate copies that were dropped later: the network was busy but **goodput** was near zero. Van Jacobson's 1988 fixes (slow start, congestion avoidance, fast retransmit, better RTO) became the basis of RFC 5681.

## How it works

TCP has no explicit signal from the network (unless ECN is used), so it treats **packet loss** as the sign of congestion:

| Signal | Meaning | Severity |
|--------|---------|----------|
| Retransmission timeout (RTO) | Nothing is getting through, ACK clock lost | Severe |
| 3 duplicate ACKs | One segment lost, later ones still arriving | Mild |
| ECN-Echo flag | Router marked a packet instead of dropping | Mild, no loss |

### State variables

| Variable | Meaning |
|----------|---------|
| `cwnd` | Congestion window (bytes or MSS) |
| `ssthresh` | Slow start threshold: boundary between slow start and congestion avoidance |
| `FlightSize` | Bytes sent but not yet ACKed |
| `IW` | Initial window, 10 MSS on modern stacks (RFC 6928); textbooks use 1 MSS |

### 1. Slow start (exponential growth)

1. Start with `cwnd = IW`.
2. For every ACK of new data, `cwnd += 1 MSS`.
3. A full window of ACKs comes back each RTT, so `cwnd` **doubles every RTT**: 1, 2, 4, 8 ...
4. Stop when `cwnd >= ssthresh` and switch to congestion avoidance.

Time to reach a window of W segments starting from 1: about `log2(W)` RTTs.

### 2. Congestion avoidance (additive increase)

1. For every ACK, `cwnd += MSS x MSS / cwnd`.
2. Net effect: **+1 MSS per RTT** (linear growth), probing gently for spare capacity.

### 3. Reaction to loss (multiplicative decrease)

**On timeout (all variants):**

```text
ssthresh = max(FlightSize / 2, 2 MSS)
cwnd     = 1 MSS            (loss window)
-> slow start again
```

**On 3 duplicate ACKs: fast retransmit** - retransmit the missing segment immediately, without waiting for the RTO. Three duplicates (not one or two) are required because simple reordering can create one or two.

**Fast recovery (Reno, RFC 5681):**

```text
ssthresh = max(FlightSize / 2, 2 MSS)
cwnd     = ssthresh + 3 MSS        (3 segments have left the network)
each further dup ACK: cwnd += 1 MSS (inflate, keeps the ACK clock going)
new ACK arrives:      cwnd  = ssthresh (deflate) -> congestion avoidance
```

This is **AIMD**: Additive Increase (+1 MSS/RTT), Multiplicative Decrease (halve on loss), producing the classic sawtooth.

## Key concepts / types

### Tahoe vs Reno vs NewReno

| Feature | Tahoe (1988) | Reno (1990) | NewReno (RFC 6582) |
|---------|--------------|-------------|--------------------|
| Slow start, congestion avoidance | Yes | Yes | Yes |
| Fast retransmit (3 dup ACKs) | Yes | Yes | Yes |
| On 3 dup ACKs | `cwnd = 1`, slow start | `cwnd = ssthresh` (+3), fast recovery | Same as Reno |
| On timeout | `cwnd = 1` | `cwnd = 1` | `cwnd = 1` |
| Multiple losses in one window | Slow start handles it | Exits recovery on first new ACK, often ends in a timeout | Stays in recovery on **partial ACKs**, retransmits next hole each RTT |
| Weakness | Drains pipe on every loss | Bad with burst losses | One hole repaired per RTT (SACK fixes this) |

**SACK** (RFC 2018) lets the receiver report exactly which blocks arrived, so the sender can repair several holes in one RTT. It is on by default on modern OSes.

### Worked trace (Reno vs Tahoe, units of MSS)

Assumptions: `IW = 1 MSS`, initial `ssthresh = 16`; **timeout during round 9**; **3 dup ACKs during round 18**. Slow start is capped at `ssthresh` when it would overshoot (as Linux does).

| Round | Reno cwnd | Reno ssthresh | Phase / event | Tahoe cwnd |
|-------|-----------|---------------|---------------|------------|
| 1 | 1 | 16 | Slow start | 1 |
| 2 | 2 | 16 | Slow start | 2 |
| 3 | 4 | 16 | Slow start | 4 |
| 4 | 8 | 16 | Slow start | 8 |
| 5 | 16 | 16 | Reached ssthresh, enter CA | 16 |
| 6 | 17 | 16 | CA, +1 per RTT | 17 |
| 7 | 18 | 16 | CA | 18 |
| 8 | 19 | 16 | CA | 19 |
| 9 | 20 | 16 | **Timeout**: ssthresh = 20/2 = 10, cwnd = 1 | 20 |
| 10 | 1 | 10 | Slow start | 1 |
| 11 | 2 | 10 | Slow start | 2 |
| 12 | 4 | 10 | Slow start | 4 |
| 13 | 8 | 10 | Slow start | 8 |
| 14 | 10 | 10 | Would be 16, capped at ssthresh; enter CA | 10 |
| 15 | 11 | 10 | CA | 11 |
| 16 | 12 | 10 | CA | 12 |
| 17 | 13 | 10 | CA | 13 |
| 18 | 14 | 10 | **3 dup ACKs**: ssthresh = 14/2 = 7 | 14 |
| 19 | 7 | 7 | Reno: fast recovery done, CA from 7 | 1 (Tahoe: slow start) |
| 20 | 8 | 7 | CA | 2 |
| 21 | 9 | 7 | CA | 4 |

Tahoe continues 4 -> 7 (capped at ssthresh 7) -> 8. After the 3-dup-ACK event Reno sends 7 + 8 + 9 = 24 segments in rounds 19 to 21; Tahoe sends 1 + 2 + 4 = 7. That gap is why fast recovery matters. See the graph in [diagram.md](diagram.md).

### TCP throughput formula (Mathis et al.)

For a long-lived Reno flow with random loss probability `p`:

```text
Throughput ~= (MSS / RTT) x (C / sqrt(p)),   C = sqrt(3/2) ~= 1.22

Example: MSS = 1460 B, RTT = 100 ms, p = 1e-4 (0.01 %)
sqrt(p) = 0.01
Throughput = 1.22 x 1460 / (0.1 x 0.01) = 1,781,200 B/s ~= 14.25 Mbit/s
```

Consequences: throughput is inversely proportional to RTT and to `sqrt(p)`. To get 10 Gbit/s with 1500 B packets over 100 ms, Reno needs `p = (1.22 x 12000 bits / (0.1 s x 1e10))^2 ~= 2.1e-10`, i.e. at most one loss per about 5 billion packets, and an average window of `1e10 x 0.1 / 12000 ~= 83,333` packets. This is why high-speed variants (CUBIC, BBR) exist.

### CUBIC (Linux default since 2.6.19, RFC 9438)

- Window grows as a **cubic function of time since the last loss**, not per ACK, so it is less RTT-dependent:

```text
W(t) = C x (t - K)^3 + Wmax        C = 0.4, beta = 0.7
K    = cbrt(Wmax x (1 - beta) / C)

On loss: Wmax = current cwnd, cwnd = 0.7 x Wmax (decrease by 30 %, not 50 %)
Example: Wmax = 100 MSS -> cwnd = 70, K = cbrt(100 x 0.3 / 0.4) = cbrt(75) ~= 4.22 s
```

- Concave growth up to `Wmax` (fast, then slows near the old loss point), plateau, then convex growth to probe beyond. Includes a "TCP-friendly" region so it never does worse than Reno.

### BBR (Bottleneck Bandwidth and RTT, Google, 2016)

- **Model-based**, not loss-based. Continuously estimates bottleneck bandwidth `BtlBw` (max delivery rate over recent RTTs) and `RTprop` (min RTT over the last 10 s).
- Sends at `pacing_rate = gain x BtlBw` and caps in-flight data at about `2 x BDP` (`BDP = BtlBw x RTprop`), keeping queues short.
- Phases: **Startup** (gain about 2.89, exponential), **Drain**, **ProbeBW** (cycle gains 1.25, 0.75, then 1.0), **ProbeRTT** (every 10 s, cwnd to 4 packets for at least 200 ms to re-measure min RTT).
- Good on lossy, long, or shallow-buffer paths (random loss does not halve its rate). BBRv1 can be unfair to CUBIC and cause high retransmits in shallow buffers; BBRv2/v3 add loss and ECN response.

### ECN (Explicit Congestion Notification, RFC 3168)

1. Endpoints negotiate ECN in the handshake (SYN with ECE + CWR, SYN-ACK with ECE).
2. Packets are sent with IP ECN bits `ECT(0)` or `ECT(1)`.
3. A congested AQM router sets **CE** (Congestion Experienced) instead of dropping.
4. Receiver echoes it with the **ECE** flag in TCP ACKs until the sender replies with **CWR** (Congestion Window Reduced).
5. Sender reacts as for a loss (halve `cwnd`) but nothing needs retransmitting.

### RED and AQM

Drop-tail queues fill completely before dropping, causing **bufferbloat** (huge delay) and **global synchronization** (all flows halve together). **Active Queue Management** drops or marks early:

- **RED** (Random Early Detection): drop probability rises linearly from 0 to `maxp` as the average queue goes from `minth` to `maxth`; above `maxth` drop everything.
- **CoDel / FQ-CoDel** (Linux default qdisc on many distros): drops based on how long packets sit in the queue (target 5 ms), with per-flow fair queuing.

### Fairness of AIMD

Two flows sharing a link of capacity R: additive increase moves both by the same amount (parallel to the fairness line), multiplicative decrease halves both (towards the origin), so each cycle reduces the difference between them and they converge to `R/2` each (Chiu and Jain). Caveats: flows with shorter RTT increase faster and get more bandwidth (**RTT unfairness**), and an app opening N parallel connections gets about N shares. UDP traffic without congestion control is not constrained at all.

### Checking the algorithm on Linux

```bash
sysctl net.ipv4.tcp_congestion_control             # e.g. cubic
sysctl net.ipv4.tcp_available_congestion_control   # e.g. reno cubic bbr
sudo modprobe tcp_bbr
sudo sysctl -w net.ipv4.tcp_congestion_control=bbr
sudo sysctl -w net.core.default_qdisc=fq           # pacing for BBR
ss -ti                                             # per-socket: cubic/bbr, cwnd, ssthresh, rtt
```

Per socket: `setsockopt(fd, IPPROTO_TCP, TCP_CONGESTION, "bbr", 3)`. Windows: `netsh int tcp show supplemental` (CUBIC is default since Windows 10 1709).

## Real-world example

A video CDN serving users over mobile networks with 1 to 2 % random radio loss switches from CUBIC to BBR. Loss-based CUBIC keeps cutting `cwnd` on non-congestion loss, so throughput collapses (Mathis: 1.22 / sqrt(0.01) = 12.2 segments per RTT). BBR keys on measured delivery rate and RTT, so throughput stays near the bottleneck bandwidth and rebuffering drops. Google reported large throughput gains on YouTube and B4 WAN after deploying BBR.

## Advantages / Disadvantages

| Advantage | Disadvantage |
|-----------|--------------|
| Prevents congestion collapse without router support | Loss is a late, ambiguous signal (wireless loss is not congestion) |
| AIMD converges to fair share | RTT unfairness; parallel connections game fairness |
| Fully end to end, deployable per host | Slow start needs many RTTs on long paths |
| Fast retransmit/recovery avoid most timeouts | Loss-based algorithms fill buffers (bufferbloat) |
| Pluggable algorithms (CUBIC, BBR) | Mixed algorithms on one link can be unfair |

## Key points to remember

- Congestion control = sender's `cwnd`, protects the network; flow control = receiver's `rwnd`.
- Slow start: +1 MSS per ACK, doubles per RTT until `ssthresh`.
- Congestion avoidance: +1 MSS per RTT (additive increase).
- Timeout: `ssthresh = FlightSize/2`, `cwnd = 1 MSS`, slow start.
- 3 dup ACKs: fast retransmit; Reno/NewReno fast recovery sets `cwnd = ssthresh` (+3 inflation); Tahoe sets `cwnd = 1`.
- NewReno handles partial ACKs; SACK repairs multiple holes per RTT.
- Throughput ~= `1.22 x MSS / (RTT x sqrt(p))`.
- CUBIC: Linux default, cubic in time, beta 0.7. BBR: model-based (BtlBw, RTprop), pacing.
- ECN marks instead of dropping; RED/CoDel are AQM schemes that signal early.
- Check with `sysctl net.ipv4.tcp_congestion_control` and `ss -ti`.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
