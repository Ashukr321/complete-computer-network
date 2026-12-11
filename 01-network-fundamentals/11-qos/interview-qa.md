# QoS (Quality of Service) — Interview Questions & Answers

## Basic

### Q1. What is QoS?
Quality of Service is a set of mechanisms (classification, marking, queuing, policing, shaping, congestion avoidance) that give different traffic types different priority and resources, so critical and real-time applications perform well during congestion.

### Q2. What are the main QoS parameters?
Bandwidth, latency (delay), jitter (delay variation), packet loss, and reliability. For VoIP: one-way delay below 150 ms, jitter below 30 ms, loss below 1%.

### Q3. Name the three QoS models.
- **Best effort**: no QoS, FIFO.
- **IntServ**: per-flow end-to-end reservation using RSVP; hard guarantees; poor scalability.
- **DiffServ**: packets marked with DSCP into classes; each hop applies a per-hop behaviour; scalable.

### Q4. What is DSCP and which value is used for voice?
Differentiated Services Code Point - 6 bits in the IP header's DS field (64 values). Voice uses **EF (Expedited Forwarding) = 46** (binary 101110). Interactive video typically uses AF41 = 34.

### Q5. What is jitter and why does it matter?
Jitter is the variation in packet arrival delay. Real-time apps play audio/video at a steady rate; uneven arrivals cause choppy audio. Receivers use jitter buffers, which add delay; excessive jitter causes late packets to be discarded.

## Intermediate

### Q6. Policing vs shaping?
Policing enforces a rate by **dropping or re-marking** excess packets immediately (ingress or egress, no delay, bursty output). Shaping **buffers** excess packets and sends them later (egress only, adds delay, smooth output, TCP-friendlier). ISPs police; customers shape to match the ISP's contract.

### Q7. Token bucket vs leaky bucket?
Token bucket: tokens accumulate at rate r up to size b; packets consume tokens, so **bursts up to b** are allowed while the average rate stays at r. Leaky bucket: packets queue in a bucket and leave at a **constant rate**, eliminating bursts; overflow is dropped.

### Q8. Compare FIFO, PQ, WFQ, CBWFQ and LLQ.
| Queuing | Key trait |
|---|---|
| FIFO | One queue, no differentiation |
| PQ | Strict priority, can starve lower queues |
| WFQ | Per-flow fairness by weight, automatic |
| CBWFQ | User classes with guaranteed minimum bandwidth |
| LLQ | CBWFQ + policed strict-priority queue for voice/video |

### Q9. What is WRED and why is it better than tail drop?
Tail drop discards all arrivals when the queue is full, causing **TCP global synchronization** (all flows slow down and speed up together, wasting bandwidth) and favouring aggressive flows. RED drops randomly once the average queue exceeds a minimum threshold, slowing some TCP flows early. **WRED** applies different thresholds per DSCP/precedence so low-priority traffic is dropped first.

### Q10. Why does IntServ not scale?
Every router on the path must keep per-flow reservation state (RSVP PATH/RESV), do admission control and refresh it periodically. Core routers carrying millions of flows cannot maintain that state. DiffServ keeps state only per class (a handful), making it scalable.

## Advanced

### Q11. VoIP calls are choppy only during nightly backups over a 50 Mbps WAN. How do you fix it with QoS?
- Classify and mark: voice EF at the phone (trust boundary at the access switch), signalling CS3/AF31, backup traffic CS1 (scavenger).
- On the WAN egress, **shape** to the real contracted rate (so queuing happens on your router, not the ISP's), then apply **LLQ**: priority queue for EF (around 20-33% of link), CBWFQ guarantees for business classes, small share for scavenger.
- Apply WRED in data classes.
- Verify with `show policy-map interface` (drops per class) and call quality metrics (MOS, jitter).

### Q12. Why should you shape on the customer side when the ISP polices at a lower rate than the physical interface?
If a 1 Gbps interface connects to a 100 Mbps service, the router thinks there is no congestion and its queues never fill, so its QoS policy never activates; the ISP's policer drops excess packets randomly, including voice. Shaping to 100 Mbps creates back-pressure locally so your queuing policy (LLQ/CBWFQ) decides what gets delayed or dropped. This is hierarchical QoS (parent shaper, child queuing policy).

### Q13. Calculate: a token bucket with r = 2 Mbps and b = 500 KB. How much data can be sent in 1 second starting with a full bucket?
Max data = b + r x t = 500 KB + (2 Mbps x 1 s / 8) = 500 KB + 250 KB = **750 KB** in the first second. After the burst is spent, the sustained rate is 2 Mbps (250 KB/s).

### Q14. QoS markings are set correctly on the LAN but lost when traffic crosses the Internet. Why and what are the options?
ISPs typically re-mark to 0 or ignore DSCP from customers - the Internet is best effort. Options: use an MPLS VPN with a QoS SLA (DSCP mapped to MPLS TC), SD-WAN with application-aware path selection and FEC, or at least shape and queue at your own WAN edge in both directions (and ask ISP for egress queuing toward you). Also note IPsec tunnels copy DSCP to the outer header by default, so marking can survive encryption.

### Q15. What problem can an oversized strict-priority queue cause, and how is it prevented?
If too much traffic is placed in the priority queue (or a misbehaving app marks itself EF), it can **starve** all other classes. LLQ prevents this by implicitly **policing** the priority queue to its configured rate during congestion; design guidelines keep it to roughly 33% of the link. Also re-mark untrusted traffic at the trust boundary so endpoints cannot self-promote.
