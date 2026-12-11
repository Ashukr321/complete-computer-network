# Data Propagation and Its Types — Interview Questions & Answers

## Basic

### Q1. What is propagation delay?
The time for a signal (one bit) to travel from sender to receiver across the medium: `d_prop = distance / propagation speed`. In copper or fibre the speed is about 2×10^8 m/s, so 1000 km takes about 5 ms.

### Q2. What is transmission delay?
The time to push all bits of a packet onto the link: `d_trans = L / R`. A 1500-byte packet on a 100 Mbps link takes 12,000 / 10^8 = 120 µs.

### Q3. What are the four components of nodal delay?
Processing (header checks, lookup), queuing (waiting in the output buffer), transmission (L/R) and propagation (d/s).

### Q4. Define unicast, broadcast, multicast and anycast.
Unicast: one sender to one receiver. Broadcast: one to all hosts in a network. Multicast: one to a subscribed group (224.0.0.0/4). Anycast: one to the nearest of several hosts sharing the same address.

### Q5. What are simplex, half-duplex and full-duplex?
Simplex: one direction only (TV broadcast). Half-duplex: both directions but one at a time (walkie-talkie, hub Ethernet). Full-duplex: both directions simultaneously (telephone, switched Ethernet).

## Intermediate

### Q6. Difference between transmission and propagation delay?
| Transmission | Propagation |
|--------------|-------------|
| `L/R` | `d/s` |
| Depends on packet size and bandwidth | Depends on distance and medium |
| Reduced by faster links | Reduced only by shorter paths |
| Time to put bits on the wire | Time for a bit to cross the wire |

### Q7. Limited vs directed broadcast?
Limited broadcast `255.255.255.255` reaches all hosts on the local network and is never forwarded by routers (used by DHCP). Directed broadcast is the all-ones host address of a specific subnet (e.g. 10.1.1.255/24); it can be routed to that subnet and broadcast there, but routers disable it by default to prevent Smurf amplification attacks.

### Q8. How does queuing delay behave as load increases?
It depends on traffic intensity `I = L·a/R`. Near 0, queuing is negligible; as I approaches 1, average queuing delay rises steeply; above 1, the queue grows without bound and packets are dropped. Bursty arrivals increase delay even below 1.

### Q9. Why does IPv6 not have broadcast?
Broadcast interrupts every host on a link. IPv6 replaces it with multicast, e.g. FF02::1 (all nodes) and solicited-node multicast addresses for Neighbor Discovery, so only interested hosts process the packets.

### Q10. Explain ground, sky and line-of-sight propagation.
- **Ground wave** (< ~2 MHz): follows the Earth's surface; AM radio.
- **Sky wave** (~2–30 MHz): reflects off the ionosphere for long-distance HF/shortwave.
- **Line-of-sight** (> ~30 MHz): straight line between antennas; FM, TV, cellular, Wi-Fi, microwave, satellite.

## Advanced

### Q11. Calculate end-to-end delay: 3 links, each 1000 km, R = 100 Mbps, L = 1500 bytes, processing 10 µs per node, no queuing.
Per link: d_trans = 12,000/10^8 = 0.12 ms, d_prop = 10^6/(2×10^8) = 5 ms, d_proc = 0.01 ms. Total = 3 × 5.13 = **15.39 ms**. Propagation dominates, so more bandwidth barely helps.

### Q12. A satellite link has high bandwidth but users complain about slow interactive apps. Why?
Geostationary satellites are ~35,786 km up; up and down propagation is ~240 ms one way, giving RTT ≈ 500–600 ms. Interactive and TCP-handshake-heavy apps suffer regardless of bandwidth. Mitigations: LEO constellations (lower altitude), TCP acceleration/PEP, larger windows, connection reuse, QUIC 0-RTT.

### Q13. How do anycast DNS services like 1.1.1.1 work and what are the benefits?
Many data centres announce the same prefix via BGP; routers send each user's packets to the topologically nearest announcement. Benefits: lower latency, load distribution, DDoS absorption across sites, automatic failover when a site withdraws its route. Best for short UDP exchanges; long TCP sessions can break if routing shifts.

### Q14. When would you use multicast instead of unicast, and what infrastructure does it need?
For one-to-many real-time streams (IPTV, market data feeds, video conferencing inside an enterprise) where unicast would send N copies. Requires IGMP/MLD for hosts to join groups, IGMP snooping on switches to avoid flooding, and PIM (sparse or dense mode) on routers. It is rarely available across the public internet.

### Q15. A link is 1 Gbps but a single 1 KB request/response takes 80 ms. Which delay dominates and what can reduce it?
Transmission is ~8 µs, so propagation plus queuing dominate (likely long distance, RTT ~80 ms). Reduce distance (CDN/edge servers, closer region), cut round trips (keep-alive, TLS 1.3, HTTP/2, caching), and investigate bufferbloat with AQM (fq_codel) if queuing is the cause.
