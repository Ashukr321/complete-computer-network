# RIP (Routing Information Protocol)

> Network Layer (OSI Layer 3) · Topic 13

## Definition

**RIP** is an **interior gateway protocol (IGP)** based on the **distance-vector** algorithm (Bellman-Ford). Each router periodically tells its neighbours its whole routing table as a list of (destination, distance) pairs. The metric is **hop count**; the maximum usable distance is **15**, and **16 means infinity (unreachable)**, so RIP suits small networks only. RIP runs over **UDP port 520** (RIPng uses UDP 521). Administrative distance on Cisco: **120**.

## How it works

1. **Initialization** — each router knows only its directly connected networks (metric 0 on Cisco, advertised as 1 hop).
2. **Periodic updates** — every **30 s** a router sends its full table to neighbours (RIPv1 broadcast `255.255.255.255`, RIPv2 multicast `224.0.0.9`, RIPng `FF02::9`).
3. **Bellman-Ford relaxation** — for each received route to D with metric m from neighbour N:
   `new = min(16, m + 1)`; install/replace if `new < current`, or if the update comes from the **current next hop** (always accept, even if worse).
4. **Timers** age routes out when updates stop.
5. **Convergence** — after enough rounds every router has the shortest hop-count path; slow (minutes) in larger networks.

Bellman-Ford equation: `D_x(y) = min over neighbours v { c(x,v) + D_v(y) }`, with c(x,v) = 1 in RIP.

## Key concepts / types

### Timers (Cisco defaults)

| Timer | Default | Purpose |
|-------|---------|---------|
| Update | 30 s | Send full routing table (jittered to avoid synchronization) |
| Invalid (timeout) | 180 s | No update for route -> mark it unreachable (metric 16) |
| Hold-down | 180 s | Ignore worse/equal updates for a route that went down |
| Flush (garbage collection) | 240 s | Remove route from table entirely |

RFC 2453 itself defines timeout = 180 s and garbage-collection = 120 s after timeout; hold-down is a Cisco addition.

### RIPv1 vs RIPv2 vs RIPng

| Feature | RIPv1 (RFC 1058) | RIPv2 (RFC 2453) | RIPng (RFC 2080) |
|---------|------------------|------------------|------------------|
| IP version | IPv4 | IPv4 | IPv6 |
| Routing type | Classful | Classless (VLSM, CIDR) | Classless |
| Subnet mask in update | No | Yes | Prefix length |
| Update address | Broadcast 255.255.255.255 | Multicast 224.0.0.9 | Multicast FF02::9 |
| Transport | UDP 520 | UDP 520 | UDP 521 |
| Authentication | None | Plain text, MD5 (RFC 4822 adds SHA) | Relies on IPsec |
| Next-hop field | No | Yes | Yes (special RTE) |
| Route tag | No | Yes | Yes |
| Max routes per message | 25 | 25 (24 with auth) | Limited by MTU |
| Max hops | 15 | 15 | 15 |

### Count-to-infinity problem

Topology: `A --- B --- C --- Net X`. C reaches X in 1 hop, B in 2, A in 3.

1. Link C–X fails. C marks X unreachable.
2. Before C advertises, **B's periodic update arrives saying "X via me, 2 hops"**. C believes it: X = 3 via B.
3. B hears C: X = 4 via C. C hears B: X = 5 ... they bounce the metric up by 1 per exchange until **16**. This can take minutes, with a routing loop meanwhile.

### Fixes

| Technique | How it works |
|-----------|--------------|
| Maximum hop count (16 = infinity) | Bounds the counting so it terminates |
| Split horizon | Never advertise a route back out the interface it was learned from |
| Route poisoning | When a route fails, advertise it immediately with metric 16 |
| Poison reverse | Advertise routes back to the neighbour they were learned from, but with metric 16 (overrides split horizon) |
| Triggered updates | Send an update as soon as a metric changes, not waiting for 30 s |
| Hold-down timer | For 180 s after a route goes down, ignore updates that are not better than the original |

Split horizon fixes two-router loops but not loops through three or more routers; hold-down and max-hop handle those.

### Worked routing table update

Router R1 table before update:

| Dest | Hops | Next hop |
|------|------|----------|
| Net1 | 1 | direct |
| Net2 | 3 | R3 |
| Net4 | 5 | R2 |
| Net5 | 4 | R2 |

Update received from neighbour **R2**: `Net2 1, Net3 2, Net4 7, Net5 3`. Add 1 to each -> `Net2 2, Net3 3, Net4 8, Net5 4`.

| Dest | Rule applied | Result |
|------|--------------|--------|
| Net1 | Not in update | 1, direct (unchanged) |
| Net2 | 2 < 3, better | 2 via R2 |
| Net3 | New destination | 3 via R2 |
| Net4 | Next hop is already R2 -> accept even though worse | 8 via R2 |
| Net5 | Same metric, same next hop | 4 via R2 (timer refreshed) |

### RIP message format

Header: Command (1 = Request, 2 = Response), Version (1 or 2), then up to 25 Route Table Entries (20 bytes each): Address Family (2 for IPv4), Route Tag, IP Address, Subnet Mask, Next Hop, Metric (1–16).

## Real-world example

A small office with 4–5 routers, or an ISP edge redistributing to a customer CPE that only supports RIPv2. Configuration on Cisco IOS:

```text
router rip
 version 2
 network 10.0.0.0
 no auto-summary
 passive-interface GigabitEthernet0/1
```

Verify with `show ip route rip`, `show ip protocols`, `debug ip rip`.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Very simple to configure and understand | Max 15 hops: small networks only |
| Low CPU and memory | Slow convergence, count-to-infinity |
| Widely supported, vendor-neutral | Hop count ignores bandwidth/delay |
| RIPv2 supports VLSM and authentication | Full-table updates every 30 s waste bandwidth |

## Key points to remember

- Distance-vector, Bellman-Ford, metric = hop count, 15 max, 16 = infinity.
- UDP 520 (RIPng UDP 521); AD 120 on Cisco.
- Timers: update 30, invalid 180, hold-down 180, flush 240 seconds.
- RIPv1 classful + broadcast; RIPv2 classless + multicast 224.0.0.9 + MD5 auth; RIPng IPv6 + FF02::9.
- Count-to-infinity fixed by max hop, split horizon, poison reverse, route poisoning, triggered updates, hold-down.
- Accept a worse metric if it comes from the current next hop.
- Up to 25 routes per update message; load-balances over up to 4 equal-cost paths by default (Cisco).
- Compare with OSPF (link-state, cost by bandwidth, fast convergence).

Reference: [RFC 2453 - RIP Version 2](https://www.rfc-editor.org/rfc/rfc2453)

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
