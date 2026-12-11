# Distance Vector Routing

> Network Layer (OSI Layer 3) · Topic 12

## Definition

**Distance Vector Routing (DVR)** is a dynamic routing approach in which each router maintains a table (vector) of the best known **distance** (cost/metric) and **direction** (next hop) to every destination, and **periodically shares that whole vector only with its directly connected neighbours**. Routes are computed with the distributed **Bellman-Ford** algorithm. It is often summarised as "routing by rumour": a router knows only what its neighbours tell it, not the full topology.

Examples: **RIP** (RIPv1 RFC 1058, RIPv2 RFC 2453, UDP port 520, metric = hop count, max 15, 16 = infinity, updates every 30 s), IGRP, and EIGRP (an advanced distance vector protocol using DUAL). BGP is a related *path vector* protocol.

## How it works

1. **Initialise**: each router knows cost to itself (0) and to directly connected neighbours; every other destination is infinity.
2. **Share**: each router sends its distance vector to all neighbours (periodically, e.g. every 30 s in RIP, and on change with triggered updates).
3. **Update** using Bellman-Ford: for each destination `y`,
   `D_x(y) = min over neighbours v { c(x,v) + D_v(y) }`
   If a neighbour offers a cheaper path, update the cost and next hop.
4. **Repeat** until no table changes: the network has **converged**.
5. Routes not refreshed within a timeout (RIP: 180 s invalid, 240 s flush) are removed.

## Key concepts / types

### Worked example (4 routers)

Topology (link costs): `A-B = 1`, `B-C = 2`, `A-D = 4`, `C-D = 1`.

**Initial tables (t = 0)** — each router knows only its neighbours:

| From | to A | to B | to C | to D |
|------|------|------|------|------|
| A | 0 | 1 (B) | ∞ | 4 (D) |
| B | 1 (A) | 0 | 2 (C) | ∞ |
| C | ∞ | 2 (B) | 0 | 1 (D) |
| D | 4 (A) | ∞ | 1 (C) | 0 |

**After 1st exchange** (each router uses neighbours' initial vectors):

- A: to C = min(1 + 2 via B, 4 + 1 via D) = **3 via B**.
- B: to D = min(1 + 4 via A, 2 + 1 via C) = **3 via C**.
- C: to A = min(2 + 1 via B, 1 + 4 via D) = **3 via B**.
- D: to B = min(4 + 1 via A, 1 + 2 via C) = **3 via C**; to A stays min(4 direct, 1 + ∞) = 4 via A.

| From | to A | to B | to C | to D |
|------|------|------|------|------|
| A | 0 | 1 (B) | 3 (B) | 4 (D) |
| B | 1 (A) | 0 | 2 (C) | 3 (C) |
| C | 3 (B) | 2 (B) | 0 | 1 (D) |
| D | 4 (A) | 3 (C) | 1 (C) | 0 |

**After 2nd exchange**:

- D: to A = min(4 direct, 1 + 3 via C) = 4 (tie; keeps A).
- A: to D = min(4 direct, 1 + 3 via B) = 4 (tie).

No changes → **converged**. (Shortest A↔D is 4, either direct or A-B-C-D.)

### Count-to-infinity problem

Bad news travels slowly. Chain `A — B — C`, each link cost 1. C knows A at cost 2 via B. If link A–B fails:

1. B sets A = ∞, but before it advertises, it hears C say "A = 2".
2. B updates A = 2 + 1 = **3 via C** (a loop: B → C → B).
3. C hears B's A = 3, updates to **4 via B**.
4. They keep incrementing 5, 6, 7 ... until reaching "infinity" (RIP: 16). Meanwhile packets loop.

### Solutions

| Technique | How it works |
|-----------|--------------|
| Maximum metric (define infinity) | RIP: 16 hops = unreachable; bounds the count, limits network diameter to 15 hops |
| Split horizon | Never advertise a route back out the interface it was learned from (C would not tell B about A) |
| Split horizon with poison reverse | Advertise it back, but with metric infinity (C tells B "A = 16"), explicitly killing the loop |
| Route poisoning | Router that loses a route advertises it immediately with infinite metric |
| Triggered updates | Send updates immediately on change rather than waiting 30 s |
| Hold-down timer | After a route goes down, ignore worse-or-equal updates for that route for a period (RIP: 180 s) to let bad news spread |

Split horizon fixes two-node loops but not loops of three or more routers; hold-down and max metric handle those.

### DVR vs Link-State Routing

| Feature | Distance Vector | Link State |
|---------|-----------------|------------|
| Algorithm | Bellman-Ford (distributed) | Dijkstra SPF |
| Knowledge | Only neighbours' vectors | Full topology map (LSDB) |
| What is sent | Entire routing table | Link-state advertisements (LSAs) about own links |
| Sent to | Neighbours only | Flooded to all routers in area |
| Update style | Periodic (+ triggered) | Event-driven, small hellos |
| Convergence | Slow | Fast |
| Loops | Possible (count-to-infinity) | Rare (transient only) |
| CPU / memory | Low | Higher |
| Scalability | Small networks (RIP max 15 hops) | Large, hierarchical (areas) |
| Examples | RIP, IGRP, EIGRP (advanced DV) | OSPF, IS-IS |

## Real-world example

A small branch network with five routers runs **RIPv2**. Each router multicasts its table to `224.0.0.9` every 30 seconds. When a WAN link fails, triggered updates with poisoned routes (metric 16) spread the failure, and hold-down timers prevent flapping routes from being re-learned via stale paths. Larger enterprises usually choose OSPF or EIGRP for faster convergence.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Simple to configure and implement | Slow convergence |
| Low CPU and memory | Count-to-infinity and routing loops |
| No full topology needed | Periodic full-table updates waste bandwidth |
| Works well in small, stable networks | Hop-count metric ignores bandwidth (RIP) |
| | Limited scale (RIP: 15 hops) |

## Key points to remember

- Each router shares its **whole vector with neighbours only**; link state floods **its own links to everyone**.
- Bellman-Ford: `D_x(y) = min_v { c(x,v) + D_v(y) }`.
- RIP: UDP 520, hop count, 16 = infinity, updates 30 s, invalid 180 s, hold-down 180 s, flush 240 s.
- Count-to-infinity: good news travels fast, bad news slowly.
- Fixes: max metric, split horizon, poison reverse, route poisoning, triggered updates, hold-down.
- EIGRP is an advanced DV protocol (DUAL, loop-free, fast); BGP is path vector.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
