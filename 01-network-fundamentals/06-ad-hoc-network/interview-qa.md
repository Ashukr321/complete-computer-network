# Ad Hoc Network — Interview Questions & Answers

## Basic

### Q1. What is an ad hoc network?
A decentralized wireless network where devices communicate directly without an access point or other infrastructure. Each node acts as host and router, forwarding traffic for others (multi-hop). In 802.11 it's called IBSS (Independent BSS).

### Q2. What is a MANET?
A Mobile Ad hoc Network: a self-configuring, infrastructure-less network of mobile nodes whose topology changes dynamically as nodes move. Routing protocols like AODV and OLSR maintain paths.

### Q3. List characteristics of ad hoc networks.
No infrastructure, self-organizing and self-healing, multi-hop routing, dynamic topology, peer-to-peer, limited battery/bandwidth, shared wireless medium, rapid deployment.

### Q4. Name types of ad hoc networks.
MANET (mobile devices), VANET (vehicles, V2V/V2I), WSN (sensor networks), FANET (drones), WMN (wireless mesh), SPAN (smartphones via Wi-Fi Direct/Bluetooth).

### Q5. Difference between infrastructure mode and ad hoc mode?
Infrastructure mode uses an access point; all traffic goes through it and it connects to the wired network, with centralized security. Ad hoc mode has no AP; devices connect peer-to-peer and must relay for each other. Infrastructure scales better; ad hoc deploys faster and works without infrastructure.

## Intermediate

### Q6. Proactive vs reactive routing?
| | Proactive (DSDV, OLSR) | Reactive (AODV, DSR) |
|---|---|---|
| Routes | Always maintained | Discovered on demand |
| Latency | Low (route ready) | Discovery delay |
| Overhead | Constant periodic updates | Only when sending |
| Best for | Low mobility, frequent traffic | High mobility, sparse traffic |

### Q7. Explain AODV.
Source broadcasts RREQ; intermediate nodes record reverse paths and rebroadcast. The destination (or a node with a fresh route) unicasts RREP back, creating forward routes. Data uses hop-by-hop routing tables. Link breaks generate RERR to the source. Destination sequence numbers guarantee loop freedom and route freshness (RFC 3561).

### Q8. How does DSR differ from AODV?
DSR (RFC 4728) uses **source routing**: the full path is in each packet header, and nodes keep route caches with multiple paths. AODV keeps next-hop entries in routing tables and packets carry only the destination. DSR has more header overhead per packet; AODV relies on HELLOs and table state.

### Q9. What is OLSR and what are MPRs?
Optimized Link State Routing (RFC 3626) is a proactive link-state protocol. Each node selects a subset of 1-hop neighbors as **Multipoint Relays** that cover all 2-hop neighbors; only MPRs retransmit topology control messages, greatly reducing flooding overhead compared to classic link-state.

### Q10. What is ZRP?
Zone Routing Protocol is hybrid: each node proactively maintains routes within its zone (radius of k hops, IARP) and uses reactive route discovery (IERP) via bordercasting to peripheral nodes for destinations outside the zone.

## Advanced

### Q11. Explain the black hole and wormhole attacks in MANETs and countermeasures.
- **Black hole**: a malicious node replies to RREQs claiming the freshest/shortest route (high sequence number), attracts traffic, then drops it. Countermeasures: wait for multiple RREPs and verify, sequence-number sanity checks, secure AODV (signatures), trust/reputation-based IDS.
- **Wormhole**: two colluding nodes tunnel packets over a private link to make a distant path appear short, attracting routes. Countermeasures: packet leashes (geographic/temporal bounds), RTT-based distance checks, directional antennas.

### Q12. Design communications for a disaster-recovery team where cell towers are down.
Use rugged radios or phones forming a MANET (802.11s mesh or OLSR/BATMAN-based mesh), reactive or hybrid routing for mobility, one or more gateway nodes with satellite uplink for Internet, pre-shared keys or PKI for encryption/authentication, power-aware routing and battery packs, and prioritization (QoS) for voice/alerts over bulk data.

### Q13. Why is TCP performance poor over multi-hop ad hoc networks?
TCP interprets any loss as congestion, but MANET losses come from route breaks, wireless errors and mobility, so it needlessly cuts its window. Hidden terminals and contention between hops reduce throughput (roughly halving with each added hop on a single channel). Fixes: explicit link failure notification (ELFN), TCP Westwood/feedback-based variants, link-layer retransmission, multi-channel radios.

### Q14. When would you choose proactive over reactive routing in a VANET?
VANETs have extremely high mobility, so reactive routes break quickly and proactive tables become stale; position-based (geographic) routing like GPSR is often preferred. Proactive may suit platoons with stable relative positions and frequent safety beacons; reactive suits sparse, occasional traffic. Real VANET safety messaging mostly uses single-hop broadcast (802.11p / C-V2X).

### Q15. How do nodes get IP addresses without a DHCP server in an ad hoc network?
Options: IPv4 link-local auto-config (169.254.0.0/16, RFC 3927) or IPv6 link-local (fe80::/10) with duplicate address detection, pre-assigned static addresses, or distributed address auto-configuration protocols (MANETconf-style) where nodes agree on unique addresses. Merging partitions can create duplicates that must be resolved.
