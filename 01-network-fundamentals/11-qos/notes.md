# QoS (Quality of Service)

> Network Fundamentals · Topic 11

## Definition

**Quality of Service (QoS)** is a set of techniques that manage network resources to give **different traffic types different treatment**, so that critical or delay-sensitive applications (voice, video, transactions) receive the bandwidth, low delay, low jitter and low loss they need when links are congested. QoS does not create bandwidth - it decides **who gets it first** and **who gets dropped** when there is not enough.

## QoS parameters

| Parameter | Meaning | Typical target for VoIP (ITU-T G.114 guidance) |
|---|---|---|
| Bandwidth | Rate available to a flow | 30-100 kbps per call depending on codec (G.711 about 87 kbps on Ethernet) |
| Latency (delay) | One-way time from sender to receiver | Below 150 ms one-way |
| Jitter | Variation in delay between packets | Below 30 ms |
| Packet loss | Percentage of packets dropped | Below 1% |
| Reliability / availability | Error rate, uptime of the path | Application-dependent |

| Application | Bandwidth | Delay sensitive | Jitter sensitive | Loss sensitive |
|---|---|---|---|---|
| VoIP | Low | High | High | Medium |
| Video conferencing | High | High | High | Medium |
| Streaming video (buffered) | High | Low | Low | Medium |
| File transfer / backup | High | Low | Low | High (TCP retransmits) |
| Web browsing | Medium | Medium | Low | Medium |
| Online gaming | Low | High | High | Medium |

## How it works (typical QoS pipeline in a router/switch)

1. **Classification**: identify traffic (by ACL, ports, IP addresses, NBAR deep packet inspection, ingress interface).
2. **Marking**: write a value in the packet header so downstream devices can recognise the class quickly - **DSCP** (6 bits in IP header), **IP Precedence** (3 bits), **802.1p CoS / PCP** (3 bits in 802.1Q VLAN tag), MPLS **EXP/TC** (3 bits). Mark as close to the source as possible (trust boundary).
3. **Policing** (ingress or egress): enforce a rate limit - excess traffic is **dropped or re-marked**.
4. **Queuing / scheduling** (egress): place packets into queues per class and decide which queue to serve next.
5. **Congestion avoidance**: drop packets early and selectively (RED/WRED) before queues are full.
6. **Shaping** (egress): buffer and delay excess traffic to smooth it to a contracted rate.
7. **Link efficiency** (on slow WAN links): compression (cRTP), fragmentation and interleaving (LFI).

## Key concepts / types

### QoS models

| Model | How it works | Scalability | Guarantee | Example |
|---|---|---|---|---|
| Best effort | No differentiation, FIFO | Very high | None | The Internet by default |
| IntServ (Integrated Services) | Per-flow reservation using **RSVP** (RFC 2205); every router along the path keeps state for each flow | Poor (per-flow state in every router) | Hard guarantee (Guaranteed / Controlled-load service) | MPLS-TE uses RSVP-TE |
| DiffServ (Differentiated Services) | Packets marked with **DSCP** at the edge; each router applies a **Per-Hop Behaviour (PHB)** per class, no per-flow state (RFC 2474, RFC 2475) | High | Relative, per class (soft) | Enterprise and service provider networks |

### DSCP and PHBs

The **DS field** replaces the old IPv4 ToS byte: 6 bits **DSCP** + 2 bits **ECN**. DSCP gives 64 values.

| PHB | DSCP (decimal) | Binary | Use |
|---|---|---|---|
| Default (BE) | 0 | 000000 | Best effort |
| EF (Expedited Forwarding, RFC 3246) | 46 | 101110 | Voice - low delay, low jitter, low loss |
| AF (Assured Forwarding, RFC 2597) | AFxy = 8x + 2y | e.g. AF41 = 34 | 4 classes (x = 1-4) x 3 drop precedences (y = 1-3) |
| AF41 | 34 | 100010 | Interactive video |
| AF31 | 26 | 011010 | Call signaling / critical data (varies) |
| AF21 | 18 | 010010 | Transactional data |
| CS (Class Selector) | CS1 = 8 ... CS7 = 56 | xxx000 | Backward compatible with IP Precedence; CS1 = scavenger, CS6 = network control (routing) |

Within an AF class, higher drop precedence (y) is dropped first under congestion.

### Queuing (scheduling) mechanisms

| Mechanism | How it works | Pros | Cons |
|---|---|---|---|
| FIFO | Single queue, first in first out | Simple, default | No differentiation; bulk traffic delays voice |
| PQ (Priority Queuing) | Strict priority queues (high, medium, normal, low); lower queue served only when higher ones are empty | Lowest delay for top class | **Starvation** of lower queues |
| CQ (Custom Queuing) | Round-robin with byte counts per queue | Shares bandwidth | No priority for voice (legacy) |
| FQ / WFQ (Weighted Fair Queuing) | Per-flow queues, served by weight (based on IP precedence); low-volume flows get fair share | Fair, automatic | Per-flow, cannot guarantee bandwidth per class; no strict priority |
| CBWFQ (Class-Based WFQ) | User-defined classes each with a **guaranteed minimum bandwidth** | Bandwidth guarantee per class | No strict priority for voice |
| LLQ (Low Latency Queuing) | CBWFQ + one **strict priority queue** (policed to prevent starvation) | Best for voice + data mix; recommended | Requires careful sizing |

### Policing vs Shaping

| Aspect | Policing | Shaping |
|---|---|---|
| Action on excess | Drop or re-mark immediately | Buffer (queue) and send later |
| Direction | Ingress or egress | Egress only |
| Effect on delay | No added delay | Adds delay (and jitter) |
| Output shape | Saw-tooth, bursty | Smooth |
| TCP impact | Drops cause retransmissions, lower throughput | Fewer drops, friendlier to TCP |
| Buffer needed | No | Yes |
| Typical use | ISP enforcing a contract on customer traffic | Customer conforming to the ISP's contract (CIR) on a WAN link |

### Token bucket vs leaky bucket

| Aspect | Token bucket | Leaky bucket |
|---|---|---|
| Idea | Tokens added at rate **r** into a bucket of size **b**; a packet can be sent only if enough tokens exist | Packets enter a bucket (queue) and leak out at a **constant rate** |
| Bursts | **Allows bursts** up to bucket size b | **No bursts** - output is perfectly smooth |
| When bucket is full | Extra tokens discarded | Extra packets dropped |
| Output rate | Variable, average r | Constant |
| Used for | Policing and shaping (CIR, Bc, Be) | Traffic smoothing (ATM GCRA is a variant) |

Token bucket formula: max data sent in time t = **b + r x t**. Cisco shaping terms: **CIR** (committed rate), **Bc** (committed burst), **Tc = Bc / CIR** (time interval), **Be** (excess burst).

### Congestion avoidance

| Technique | Description |
|---|---|
| Tail drop | When queue is full, drop all new arrivals - causes **TCP global synchronization** (all flows back off and ramp up together) and unfair treatment |
| RED (Random Early Detection) | Starts dropping randomly when average queue depth exceeds a **minimum threshold**; drop probability rises linearly to the **max threshold** (mark probability denominator); above max, all dropped |
| WRED (Weighted RED) | RED with different thresholds per class (DSCP / IP precedence) - drops low-priority / high drop-precedence traffic first |
| ECN (RFC 3168) | Instead of dropping, router marks the 2 ECN bits (CE); receiver echoes it so the sender slows down without loss |

## Real-world example

A branch has a 20 Mbps WAN link shared by Teams calls, ERP and file backups. Policy (Cisco MQC):

```
class-map match-any VOICE
 match dscp ef
class-map match-any VIDEO
 match dscp af41
policy-map WAN-EDGE
 class VOICE
  priority percent 20         ! LLQ strict priority, implicitly policed
 class VIDEO
  bandwidth percent 30        ! CBWFQ guarantee
 class class-default
  fair-queue
  random-detect dscp-based    ! WRED
policy-map SHAPE-20M
 class class-default
  shape average 20000000
  service-policy WAN-EDGE     ! hierarchical: shape then queue
interface GigabitEthernet0/1
 service-policy output SHAPE-20M
```

IP phones mark voice EF (46) at the source; the access switch trusts the phone's marking; during backups, calls still get priority and bulk traffic absorbs the drops.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Predictable performance for critical apps | Does not add capacity; only redistributes it |
| Better user experience for voice/video | Complex to design and maintain end to end |
| Efficient use of expensive WAN links | Markings are usually not honoured across the public Internet |
| Protects network control traffic (routing) | Misconfiguration (e.g. oversized priority queue) can starve other traffic |

## Key points to remember

- QoS parameters: **bandwidth, latency, jitter, packet loss, reliability**. VoIP: below 150 ms delay, 30 ms jitter, 1% loss.
- Models: **Best effort, IntServ (RSVP, per-flow, does not scale), DiffServ (DSCP, per-class, scales)**.
- DSCP = 6 bits in DS field; **EF = 46** for voice; **AF41 = 34** for video; AFxy = 8x + 2y; CS values = precedence x 8.
- L2 marking: 802.1p CoS (3 bits in 802.1Q tag). MPLS: TC/EXP (3 bits).
- Queuing: FIFO, PQ (starvation), WFQ, CBWFQ (bandwidth guarantee), **LLQ = CBWFQ + strict priority** (best for voice).
- **Policing drops/re-marks; shaping buffers/delays**. Shaping only outbound.
- **Token bucket allows bursts; leaky bucket outputs at a constant rate.**
- Tail drop causes TCP global synchronization; **RED/WRED** drop early and selectively; ECN marks instead of dropping.
- QoS only matters when there is congestion - "QoS manages unfairness".

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
