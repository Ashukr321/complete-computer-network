# Link State Routing — Interview Questions & Answers

## Basic

### Q1. What is link state routing?
A dynamic routing method where every router floods a description of its own links (neighbours and costs) to all routers in the area. Each router builds the same Link State Database (a full topology map) and runs Dijkstra's SPF algorithm locally to compute shortest paths. OSPF and IS-IS are link state protocols.

### Q2. What are the main steps of link state routing?
1. Discover neighbours with Hello packets.
2. Measure the cost of each link.
3. Build an LSP/LSA containing own links, a sequence number and an age.
4. Flood it reliably to all routers.
5. Run Dijkstra on the LSDB and install the resulting routes.

### Q3. Which algorithm does link state routing use, and what does it need?
Dijkstra's Shortest Path First. It needs the full weighted graph (the LSDB) and non-negative link costs. It repeatedly finalises the unvisited node with the lowest tentative cost and relaxes its neighbours.

### Q4. What transport does OSPF use?
None of TCP/UDP: OSPF runs directly over IP with protocol number 89. It uses multicast 224.0.0.5 (all OSPF routers) and 224.0.0.6 (DR/BDR), and has its own acknowledgements for reliability.

### Q5. How is OSPF cost calculated?
Cost = reference bandwidth / interface bandwidth, with a Cisco default reference of 100 Mbps. 10 Mbps → 10, 100 Mbps → 1, T1 (1.544 Mbps) → 64. The cost of a route is the sum of the outgoing interface costs along the path.

## Intermediate

### Q6. Why do LSAs carry a sequence number and an age?
The sequence number tells routers which copy of an LSA is newer; a router only installs and refloods an LSA with a higher sequence than the one it holds, which also stops flooding from looping. The age field increases over time; an LSA that is not refreshed reaches MaxAge (3600 s in OSPF) and is removed, so stale information from a dead router disappears. OSPF refreshes its own LSAs every 30 minutes.

### Q7. Why does OSPF use areas, and what is area 0?
Areas limit flooding and SPF computation to a portion of the network, keeping LSDBs small and isolating instability. Area 0 is the backbone; every other area must connect to it (directly or via a virtual link), and all inter-area traffic passes through it. ABRs summarise routes between areas using Type 3 LSAs.

### Q8. What are DR and BDR and why are they needed?
On multi-access segments (Ethernet), a full mesh of adjacencies among n routers would need n(n−1)/2 adjacencies and duplicate flooding. A Designated Router (and Backup DR) is elected by highest priority, then highest router ID. Other routers form full adjacencies only with the DR and BDR and send updates to 224.0.0.6; the DR refloods to 224.0.0.5. The election is non-preemptive.

### Q9. Name the OSPF LSA types.
Type 1 Router (every router, intra-area), Type 2 Network (DR), Type 3 Summary (ABR, inter-area prefixes), Type 4 ASBR Summary (ABR, how to reach an ASBR), Type 5 AS External (ASBR, external routes), Type 7 NSSA External (in NSSAs, converted to Type 5 by the ABR).

### Q10. Compare link state and distance vector routing.
DV shares its whole table with neighbours periodically and uses Bellman-Ford; it is simple but converges slowly and suffers from count-to-infinity. LS floods only its own links to all routers and runs Dijkstra on a full map; it converges fast with no count-to-infinity but needs more memory, CPU and design effort. LS scales better through areas.

## Advanced

### Q11. Run Dijkstra from A on: A-B 2, A-C 5, B-C 1, B-D 4, C-D 2, C-E 6, D-E 1, D-F 7, E-F 3.
- Init: B 2, C 5. Finalise B (2).
- Via B: C = min(5, 3) = 3, D = 6. Finalise C (3).
- Via C: D = min(6, 5) = 5, E = 9. Finalise D (5).
- Via D: E = min(9, 6) = 6, F = 12. Finalise E (6).
- Via E: F = min(12, 9) = 9. Finalise F (9).

Routing table at A: B 2, C 3, D 5, E 6, F 9, all with next hop B. The direct A-C link (5) is unused because A-B-C costs 3.

### Q12. A network has 1 Gbps and 10 Gbps links but OSPF load-shares equally across them. Why, and how do you fix it?
With the default 100 Mbps reference bandwidth, both links compute cost 100/1000 and 100/10000, which round up to the minimum cost 1. Equal cost leads to ECMP. Set `auto-cost reference-bandwidth 100000` (100 Gbps) on every router: 1 Gbps then costs 100 and 10 Gbps costs 10, so the faster link is preferred. It must be consistent on all routers or paths will be asymmetric and suboptimal.

### Q13. Two OSPF routers are stuck in ExStart/Exchange, or never get past Init. How do you troubleshoot?
- Stuck in **Init**: Hellos are one-way; check ACLs or multicast filtering, and unidirectional links.
- Not becoming neighbours at all: mismatched area ID, Hello/Dead timers, subnet/mask, authentication, area type (stub flag), or duplicate router IDs.
- Stuck in **ExStart/Exchange**: usually an **MTU mismatch**; DBD packets larger than the neighbour's MTU are dropped. Match MTUs (or `ip ospf mtu-ignore` as a workaround).
- Stuck in **2-Way** between DROTHERs is normal, not a fault.

### Q14. Why is link state routing loop-free, and when can a transient loop still occur?
Once all routers hold the same LSDB and run the same deterministic SPF, their trees are consistent, so packets cannot loop and there is no count-to-infinity. During convergence, however, routers receive the new LSA and finish SPF at slightly different times; for that short window (micro-loops, typically milliseconds) one router may forward using the old tree and another using the new one. Techniques like LFA/TI-LFA fast reroute and ordered FIB updates reduce this.

### Q15. A link in area 1 flaps every few seconds. What is the impact and how is it contained?
Each flap originates a new Router LSA, floods the area and triggers SPF on every router in area 1, burning CPU and possibly causing micro-loops. Containment: SPF and LSA throttling (exponential back-off timers), interface dampening, BFD with sensible timers, and summarisation at the ABR so other areas see a stable summary route and are not affected at all. Fix the physical cause (bad optic, duplex mismatch).
