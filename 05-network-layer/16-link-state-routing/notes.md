# Link State Routing

> Network Layer (OSI Layer 3) · Topic 16

## Definition

**Link State Routing (LSR)** is a dynamic routing approach in which **every router learns the complete topology** of its routing domain (area) and then independently computes the shortest path to every destination using **Dijkstra's Shortest Path First (SPF)** algorithm. Each router describes only **its own links** (neighbours and costs) in a **Link State Packet/Advertisement (LSP/LSA)** and **floods** it to **all** routers. All routers end up with an identical **Link State Database (LSDB)**, a map of the network, from which each builds its own shortest-path tree.

Examples: **OSPF** (OSPFv2 RFC 2328 for IPv4, OSPFv3 RFC 5340 for IPv6) and **IS-IS** (ISO 10589, RFC 1195 for IP).

Contrast with distance vector: DV tells **neighbours** about **the whole network** ("routing by rumour"); LS tells **the whole network** about **its neighbours** ("routing by map").

## How it works

1. **Neighbour discovery**: each router sends periodic **Hello** packets on every interface (OSPF: every 10 s on broadcast/P2P links, dead interval 40 s). Two routers become neighbours when they see each other's ID in the Hello and parameters match (area, timers, subnet, authentication).
2. **Measure link cost**: each link gets a cost, usually derived from bandwidth (OSPF) or configured manually (IS-IS default 10 per link).
3. **Build an LSP/LSA** describing the router's own links. Key fields:
   - **Originating router ID**
   - **List of neighbours/links and their costs**
   - **Sequence number**: incremented each time a new LSA is originated; a higher number means newer information (OSPF uses 32-bit signed numbers starting at `0x80000001`).
   - **Age**: increases while the LSA sits in the database; OSPF refreshes LSAs every 30 min (LSRefreshTime) and flushes at MaxAge = 3600 s (1 hour).
4. **Reliable flooding**: the LSA is sent out every interface except the one it arrived on. Each receiver:
   - If the sequence number is **newer** than its stored copy → install it, acknowledge it, and flood it onwards.
   - If it is **the same or older** → acknowledge/discard (no reflooding), which stops flooding loops.
   - Every LSA is explicitly **acknowledged** (OSPF LSAck) and retransmitted if no ACK arrives.
5. **Build the LSDB**: after flooding, all routers in the area have identical databases.
6. **Run Dijkstra (SPF)** with itself as root to build a **shortest-path tree**.
7. **Install routes**: for each destination, the next hop is the first hop on the tree path; these go into the routing table (RIB) and forwarding table (FIB).
8. **On change** (link up/down, cost change): only the affected router(s) originate a new LSA, flood it, and every router reruns SPF. No periodic full-table updates.

## Key concepts / types

### Dijkstra's algorithm (SPF)

- `N'` = set of nodes whose shortest path is final. `D(v)` = current best cost to v, `p(v)` = predecessor.
- **Init**: `N' = {source}`; `D(v) = c(source,v)` for neighbours, infinity otherwise.
- **Loop**: pick the node `w` not in `N'` with the smallest `D(w)`; add it to `N'`; for each neighbour `v` of `w` not in `N'`: `D(v) = min( D(v), D(w) + c(w,v) )`.
- Repeat until all nodes are in `N'`. Complexity `O(V^2)` simple, `O((V + E) log V)` with a heap. Requires **non-negative** link costs.

### Worked Dijkstra example (6 routers, source A)

Links and costs: `A-B 2`, `A-C 5`, `B-C 1`, `B-D 4`, `C-D 2`, `C-E 6`, `D-E 1`, `D-F 7`, `E-F 3`.

Each cell is `D(v), p(v)`; a dash means the node is already final.

| Step | N' (final set) | B | C | D | E | F |
|------|----------------|---|---|---|---|---|
| 0 | A | **2, A** | 5, A | ∞ | ∞ | ∞ |
| 1 | A B | – | **3, B** | 6, B | ∞ | ∞ |
| 2 | A B C | – | – | **5, C** | 9, C | ∞ |
| 3 | A B C D | – | – | – | **6, D** | 12, D |
| 4 | A B C D E | – | – | – | – | **9, E** |
| 5 | A B C D E F | – | – | – | – | – |

Reasoning per step:

- **Step 0**: neighbours of A: B = 2, C = 5. Smallest is B (2) → finalise B.
- **Step 1**: via B: C = min(5, 2+1) = **3**; D = 2+4 = 6. Smallest is C (3) → finalise C.
- **Step 2**: via C: D = min(6, 3+2) = **5**; E = 3+6 = 9. Smallest D (5) → finalise D.
- **Step 3**: via D: E = min(9, 5+1) = **6**; F = 5+7 = 12. Smallest E (6) → finalise E.
- **Step 4**: via E: F = min(12, 6+3) = **9**. Finalise F.

**Resulting routing table at A** (next hop found by walking predecessors back to A):

| Destination | Cost | Path | Next hop |
|-------------|------|------|----------|
| B | 2 | A-B | B |
| C | 3 | A-B-C | B |
| D | 5 | A-B-C-D | B |
| E | 6 | A-B-C-D-E | B |
| F | 9 | A-B-C-D-E-F | B |

Note that the direct link A-C (cost 5) is **not used**: A-B-C costs only 3. Every route leaves via B.

### OSPF (Open Shortest Path First)

| Feature | Detail |
|---------|--------|
| Transport | Runs directly over IP, **IP protocol number 89** (no TCP/UDP) |
| Multicast | `224.0.0.5` all OSPF routers, `224.0.0.6` all DR/BDR (IPv6: FF02::5, FF02::6) |
| Metric | **Cost = reference bandwidth / interface bandwidth** (Cisco default ref = 100 Mbps) |
| Packet types | 1 Hello, 2 Database Description (DBD), 3 Link State Request, 4 Link State Update, 5 Link State Ack |
| Hierarchy | Two-level: **backbone area 0** and non-backbone areas that must attach to area 0 |
| Admin distance (Cisco) | 110 |
| Features | Classless (VLSM/CIDR), authentication, equal-cost multipath (ECMP), fast convergence |

**Cost examples (reference 100 Mbps)**: 10 Mbps Ethernet = 100/10 = **10**; T1 1.544 Mbps = 100/1.544 = 64.8 → **64**; 100 Mbps = **1**; 1 Gbps = 0.1 → rounded up to **1**. Problem: FastEthernet, GigE and 10GigE all cost 1. Fix: `auto-cost reference-bandwidth 100000` (100 Gbps) on **all** routers → 1 Gbps = 100, 10 Gbps = 10, 100 Gbps = 1.

**Areas**:

- Flooding and SPF are limited to an area, so LSDB size and SPF runtime stay small.
- **ABR (Area Border Router)** connects an area to area 0 and summarises routes between them. **ASBR** injects external routes (from BGP, static, another protocol).
- Inter-area traffic always crosses area 0, which gives OSPF a loop-free hub-and-spoke design between areas.
- Area types: standard, stub (no type 5), totally stubby (no type 3/5, default only), NSSA (type 7).

**DR / BDR**: on a broadcast segment with n routers, a full mesh of adjacencies needs n(n−1)/2 (10 routers → 45). Instead a **Designated Router** and **Backup DR** are elected (highest interface priority, then highest router ID; priority 0 = never DR). All others (DROTHERs) form full adjacency only with DR and BDR, so 10 routers need only 17 (8 × 2 + DR-BDR). The election is **non-preemptive**.

**Neighbour states**: Down → Init → 2-Way → ExStart → Exchange → Loading → **Full**.

**LSA types (OSPFv2)**:

| Type | Name | Originated by | Scope |
|------|------|---------------|-------|
| 1 | Router LSA | Every router | Area |
| 2 | Network LSA | DR | Area |
| 3 | Summary LSA | ABR | Inter-area routes |
| 4 | ASBR Summary LSA | ABR | Location of an ASBR |
| 5 | AS External LSA | ASBR | Whole AS (except stub areas) |
| 7 | NSSA External LSA | ASBR in NSSA | NSSA, translated to type 5 by ABR |

### IS-IS (Intermediate System to Intermediate System)

- OSI link state protocol, also Dijkstra based; extended to carry IP (Integrated IS-IS).
- Runs **directly over the data link layer** (not over IP), so it is protocol-agnostic and hard to attack from remote IP hosts.
- Two levels: **Level 1** (intra-area), **Level 2** (backbone); L1/L2 routers connect them. Area boundaries sit **on links** between routers (OSPF boundaries sit inside ABRs).
- Uses a **DIS** (Designated IS) on LANs, similar to an OSPF DR but preemptive and with no backup.
- Preferred by many large ISPs for its scalability and simple TLV-based extensibility (IPv6, segment routing added via new TLVs).

### Link state vs distance vector

| Aspect | Distance Vector (RIP) | Link State (OSPF, IS-IS) |
|--------|-----------------------|--------------------------|
| What is shared | Whole routing table | Only own links (LSAs) |
| Shared with | Directly connected neighbours | All routers in the area (flooding) |
| Topology knowledge | None, only next hop and cost | Full map (LSDB) |
| Algorithm | Bellman-Ford (distributed) | Dijkstra SPF (local) |
| Updates | Periodic (RIP 30 s) plus triggered | Event-driven, plus 30-min refresh |
| Convergence | Slow | Fast |
| Count-to-infinity / loops | Yes, needs split horizon, hold-down | No count-to-infinity |
| Memory / CPU | Low | Higher (LSDB plus SPF runs) |
| Bandwidth | Periodic full tables | Bursty floods on change, small otherwise |
| Scalability | Small networks (RIP: 15 hops) | Large, via areas/levels |
| Metric | Hop count (RIP) | Cost based on bandwidth |
| Configuration | Simple | More complex (areas, DR, timers) |

## Real-world example

An enterprise campus runs OSPF with area 0 in the core data centre and one area per building. When a 10 Gbps uplink in building 3 fails, its two routers originate new Router LSAs within milliseconds of detecting the failure (BFD can make detection sub-second). Every router in area 3 reruns SPF and shifts traffic to the backup uplink. Routers in other areas only see an updated Type 3 summary from the ABR, or nothing at all if the ABR summarises building 3 as one prefix. Large ISPs such as tier-1 backbones commonly run IS-IS as the IGP with BGP on top.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Fast convergence, event-driven updates | More memory (LSDB) and CPU (SPF) |
| No count-to-infinity, loop-free once LSDBs agree | More complex to design and configure |
| Bandwidth-aware metric | Initial flooding burst when adjacencies come up |
| Scales with areas/levels and summarisation | A flapping link causes repeated SPF runs (mitigated by SPF throttling) |
| Each router has the full map, useful for traffic engineering | Area design mistakes (discontiguous area 0) break routing |

## Key points to remember

- LS: each router floods **its own links to everyone**; DV: shares **its whole table with neighbours**.
- Steps: Hello → cost → LSA (seq number, age) → reliable flooding → identical LSDB → Dijkstra → routing table.
- Sequence number decides which LSA is newer; age removes stale LSAs (OSPF MaxAge 3600 s, refresh 30 min).
- Dijkstra: always finalise the unvisited node with the lowest tentative cost; needs non-negative costs.
- OSPF: IP protocol 89, 224.0.0.5/6, cost = 10^8 / bandwidth (ref 100 Mbps), area 0 backbone, DR/BDR on multi-access links, AD 110.
- IS-IS: runs over L2, Level 1/Level 2, popular with ISPs.

Related: [Distance Vector Routing](../12-distance-vector-routing/notes.md) · [RIP](../13-rip/notes.md) · [Packet Switching](../11-packet-switching/notes.md) · [CIDR Notation](../18-cidr-notation/notes.md)

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
