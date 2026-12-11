# Jitter — Interview Questions & Answers

## Basic

### Q1. What is jitter?
The variation in packet delay (packet delay variation) between packets of the same stream. If packets are sent every 20 ms but arrive at uneven intervals, the network has jitter.

### Q2. How is jitter different from latency?
Latency is how long a packet takes to arrive; jitter is how much that time changes from packet to packet. A constant 300 ms delay has high latency but zero jitter.

### Q3. What causes jitter?
Variable queuing from congestion, bufferbloat, Wi-Fi contention and retransmissions, route changes or multipath, lack of QoS, slow links where big packets delay small ones, overloaded devices.

### Q4. Which applications are most affected by jitter?
Real-time interactive apps: VoIP, video conferencing, live streaming, online gaming, remote desktop. Bulk transfers (file download, web pages) mostly tolerate it.

### Q5. What is an acceptable jitter for VoIP?
Common guidance: jitter below 30 ms, one-way latency below 150 ms (ITU-T G.114), packet loss below 1%.

## Intermediate

### Q6. What is a jitter buffer and what is the trade-off?
A receiver-side buffer that holds packets briefly, reorders them and plays them out at a constant rate. A bigger buffer absorbs more jitter but adds latency; a smaller one keeps latency low but drops more late packets.

### Q7. Static vs adaptive jitter buffer?
Static has a fixed depth - simple but either wastes latency or drops packets when conditions change. Adaptive measures jitter continuously and resizes (often during silence periods) - better quality across varying networks at the cost of complexity.

### Q8. How is jitter calculated in RTP (RFC 3550)?
For consecutive packets, `D = (Ri - Rj) - (Si - Sj)` (change in transit time using arrival time R and RTP timestamp S). The running estimate is `J = J + (|D| - J)/16`. Receivers report it in RTCP Receiver Reports.

### Q9. Why do real-time apps use UDP instead of TCP?
TCP retransmits lost segments and enforces in-order delivery, so one loss stalls later data (head-of-line blocking) and creates large delay spikes - more jitter. For voice, a late packet is useless; better to skip it and use loss concealment. UDP/RTP gives the app control.

### Q10. How does QoS reduce jitter?
By classifying and marking real-time traffic (DSCP EF 46 for voice) and serving it from a strict priority / low-latency queue, voice packets do not wait behind bulk traffic, so their queuing delay stays small and consistent. Shaping and AQM keep queues short.

## Advanced

### Q11. Users complain of choppy calls only in the afternoon. How do you troubleshoot?
- Correlate with traffic: link utilization graphs, backups/updates scheduled in the afternoon.
- Measure jitter/loss with `iperf3 -u`, `mtr`, RTCP stats or VoIP monitoring (MOS) at good and bad times.
- Check QoS: are voice packets marked EF end-to-end, is DSCP being re-marked/stripped, is LLQ configured on the bottleneck (usually WAN egress)?
- Check Wi-Fi channel utilization if users are wireless.
- Fix: QoS policy, rate-limit bulk traffic, add bandwidth, AQM.

### Q12. Why can't you just set a 500 ms jitter buffer and forget about jitter?
It adds 500 ms of latency to every packet; combined with network delay this far exceeds the 150 ms interactive target, causing people to talk over each other. Jitter buffers convert jitter into latency, so you size them to the observed jitter, not maximum.

### Q13. What is bufferbloat and how does it relate to jitter?
Excessively large buffers in routers/modems fill under load, creating hundreds of ms of queuing delay that varies with traffic, i.e. high latency and jitter. Solutions: Active Queue Management (CoDel, fq_codel, CAKE, PIE) that keeps queue delay low by dropping/marking early, and SQM on home routers.

### Q14. Design network requirements for a company-wide VoIP rollout.
- Bandwidth per call: G.711 ~87 kbps per direction with overhead, Opus/G.729 less; plan for peak concurrent calls with ~25% headroom.
- QoS end-to-end: trust/mark at the phone or switch (EF for media, CS3 for signaling), LLQ at WAN edges, separate voice VLAN.
- Targets: latency < 150 ms, jitter < 30 ms, loss < 1%; monitor MOS.
- Adaptive jitter buffers on endpoints, codecs with FEC/PLC.
- Wired phones preferred; Wi-Fi with WMM if needed; SD-WAN path selection by jitter/loss.

### Q15. Can jitter cause packet reordering, and how does the receiver handle it?
Yes. Different paths (ECMP, route flaps) or queue changes can make a later packet overtake an earlier one. RTP sequence numbers let the jitter buffer reorder packets within its window; packets arriving after their playout time are discarded and concealed.
