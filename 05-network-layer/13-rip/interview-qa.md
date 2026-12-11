# RIP (Routing Information Protocol) — Interview Questions & Answers

## Basic

### Q1. What is RIP?
A distance-vector interior gateway protocol that uses the Bellman-Ford algorithm and hop count as its metric. Routers send their full routing tables to neighbours every 30 s over UDP port 520. Maximum hop count is 15; 16 is unreachable.

### Q2. Why is the maximum hop count 15?
To bound the count-to-infinity problem: metrics stop at 16, which is defined as infinity, so loops terminate. The cost is that RIP cannot be used in networks with paths longer than 15 routers.

### Q3. What are the RIP timers?
Update 30 s, invalid 180 s, hold-down 180 s, flush 240 s (Cisco defaults). RFC 2453 uses timeout 180 s and garbage-collection 120 s.

### Q4. Which port and transport does RIP use?
UDP 520 for RIPv1 and RIPv2; UDP 521 for RIPng. It is an application-layer protocol over UDP that manipulates network-layer routing.

### Q5. What is the administrative distance of RIP?
120 on Cisco (OSPF 110, EIGRP internal 90, static 1, connected 0). Lower AD is preferred when two protocols offer the same prefix.

## Intermediate

### Q6. Compare RIPv1 and RIPv2.
| | RIPv1 | RIPv2 |
|---|---|---|
| Routing | Classful | Classless (VLSM/CIDR) |
| Mask in updates | No | Yes |
| Updates sent to | Broadcast | Multicast 224.0.0.9 |
| Authentication | No | Plain text / MD5 |
| Next hop, route tag | No | Yes |
Both use hop count, 15 max, UDP 520.

### Q7. Explain the count-to-infinity problem.
When a route fails, a neighbour that still has an old route (learned through the failed router) advertises it back. The routers keep learning the route from each other, each time adding 1 hop, until the metric reaches 16. Meanwhile packets loop between them.

### Q8. What are split horizon and poison reverse?
- **Split horizon**: do not advertise a route out of the interface where it was learned.
- **Poison reverse**: advertise it back out that interface but with metric 16, explicitly telling the neighbour not to use you. It is more robust (fails fast) but makes updates larger.

### Q9. What are triggered updates and hold-down timers?
Triggered updates send changes immediately rather than waiting for the 30 s timer, speeding convergence. Hold-down: once a route is marked down, the router ignores updates with the same or worse metric for 180 s, so stale information cannot reinstate a dead route.

### Q10. How does a router process a received RIP update?
For each entry: add 1 to the metric (cap at 16). If the destination is new, add it. If the new metric is lower, replace route and next hop. If the update comes from the current next hop, accept the new metric even if it is worse. Otherwise ignore. Reset the route's invalid timer when refreshed.

## Advanced

### Q11. Why does RIP converge slowly and how would you speed it up?
Information propagates one hop per update interval and failures wait for the 180 s invalid timer. Speed-ups: triggered updates, route poisoning, tuning timers (`timers basic` on Cisco, consistently on all routers), BFD where supported, or migrate to OSPF/EIGRP for faster convergence.

### Q12. Routes are flapping and you see routing loops in a RIP network. How do you troubleshoot?
- `show ip protocols` to verify version, timers, split horizon, networks advertised.
- `debug ip rip` to see updates and metrics.
- Check for mismatched versions (v1 vs v2), disabled split horizon on multipoint Frame Relay/NBMA, auto-summary causing discontiguous network issues, and redistribution loops between RIP and another protocol (use route tags/distribute lists).

### Q13. A path through two 1 Gbps links is ignored in favour of one 1.5 Mbps link. Why?
RIP's metric is hop count only; the slow path has fewer hops. Fixes: use offset-lists to inflate metrics on slow links, or use a protocol with bandwidth-based metrics (OSPF cost, EIGRP composite).

### Q14. Why should RIPv2 authentication and passive interfaces be configured?
Without authentication any device on the segment can inject routes (traffic hijack or blackhole). MD5 authentication validates neighbours. `passive-interface` stops sending updates on user-facing LANs, reducing exposure and wasted traffic while still advertising those networks.

### Q15. RIP vs OSPF — when would you still pick RIP?
RIP: tiny, flat networks, simple CPE or legacy devices, labs. OSPF: link-state, Dijkstra SPF, cost based on bandwidth, hierarchical areas, fast convergence, no hop limit — the choice for anything medium or large.
