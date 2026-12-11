# Distance Vector Routing — Interview Questions & Answers

## Basic

### Q1. What is distance vector routing?
A dynamic routing method where each router keeps the best known cost and next hop to every destination and periodically sends its entire table (vector) to directly connected neighbours. Routes are computed with the distributed Bellman-Ford algorithm.

### Q2. What is the Bellman-Ford equation used?
`D_x(y) = min over neighbours v of { c(x,v) + D_v(y) }`: the cost from x to y is the cheapest of (link cost to neighbour + neighbour's advertised cost to y).

### Q3. Name distance vector protocols.
RIPv1, RIPv2, RIPng (IPv6), IGRP (obsolete), EIGRP (advanced/hybrid DV using DUAL). BGP is path vector, a close relative.

### Q4. What metric does RIP use and what is its limit?
Hop count. Maximum 15 hops; 16 means unreachable (infinity). Updates every 30 s over UDP 520 (RIPv2 multicasts to 224.0.0.9).

### Q5. What does "routing by rumour" mean?
A DV router does not see the topology; it trusts whatever cost its neighbours advertise. If a neighbour has stale information, it propagates.

## Intermediate

### Q6. Explain the count-to-infinity problem.
After a link failure, routers may learn the lost route back from neighbours that still hold stale costs, forming a loop. Each exchange increases the metric by one until it reaches infinity, causing slow convergence and looping packets in the meantime.

### Q7. What are split horizon and poison reverse?
- **Split horizon**: do not advertise a route out of the interface it was learned on.
- **Poison reverse**: advertise it back on that interface with an infinite metric, explicitly telling the neighbour "do not use me".
Both prevent two-node loops.

### Q8. What is a hold-down timer?
After a route is marked unreachable, the router ignores updates for that route with equal or worse metric for a period (RIP 180 s). This gives time for the failure to propagate and prevents accepting stale routes; a better metric from the original source can still be accepted.

### Q9. Compare distance vector and link-state routing.
| DV | LS |
|----|----|
| Bellman-Ford | Dijkstra |
| Shares whole table with neighbours | Floods own link info to all |
| Periodic updates | Event-driven |
| Slow convergence, loops possible | Fast convergence |
| Low resources | More CPU/memory |
| RIP | OSPF, IS-IS |

### Q10. List RIP timers.
Update 30 s, invalid 180 s (route marked unreachable), hold-down 180 s, flush 240 s (route removed). Triggered updates are sent immediately on change.

## Advanced

### Q11. Given A-B (1), B-C (2), C-D (1), A-D (4), compute A's table after convergence.
A to B = 1 via B; A to C = min(1 + 2, 4 + 1) = 3 via B; A to D = min(4 direct, 1 + 2 + 1 = 4) = 4 (tie, direct or via B). After two exchanges no tables change, so converged.

### Q12. Does split horizon solve all routing loops?
No. It prevents loops between two adjacent routers. In a triangle or larger loop, a route can still circulate through three routers. Max metric, hold-down timers and triggered updates are needed, or a loop-free algorithm like EIGRP's DUAL (feasibility condition).

### Q13. A network has 20 routers in a chain. Can RIP work? What would you use instead?
No: the longest path exceeds 15 hops, so far routers become unreachable (metric 16). Use OSPF (hierarchical areas, cost based on bandwidth) or EIGRP; for inter-domain, BGP.

### Q14. How does EIGRP avoid DV problems?
It uses DUAL: keeps a successor and loop-free feasible successors (satisfying the feasibility condition, reported distance less than current feasible distance). On failure it switches instantly to a feasible successor or queries neighbours. It sends partial, bounded updates only on change and uses a composite metric (bandwidth, delay).

### Q15. After a link failure in a RIP network, users see intermittent connectivity for several minutes. Explain and fix.
Slow DV convergence: hold-down (180 s) and flush timers delay route updates, and count-to-infinity may cause transient loops. Fixes: ensure split horizon/poison reverse and triggered updates are on, tune timers carefully (consistently on all routers), add redundancy with floating static routes, or migrate to OSPF/EIGRP with BFD for sub-second failure detection.
