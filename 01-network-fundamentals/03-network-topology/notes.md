# Network Topology

> Network Fundamentals · Topic 3

## Definition

**Network topology** is the arrangement of nodes and links in a network.

- **Physical topology** — the actual physical layout of cables/devices (how it is wired).
- **Logical topology** — how data actually flows between nodes, regardless of physical layout (how signals/frames travel).

The two can differ: classic Ethernet is a **logical bus** even when wired as a **physical star** through a hub; Token Ring (IEEE 802.5) was a **logical ring** wired as a **physical star** using a MAU (Multistation Access Unit).

## How it works

### Bus
1. All devices tap into one shared backbone cable, terminated at both ends (terminators absorb signals to prevent reflection).
2. A sender broadcasts the signal along the cable; every node sees it, only the addressed node keeps it.
3. Only one device can transmit at a time; collisions handled with CSMA/CD (10BASE2/10BASE5 coax Ethernet).

### Star
1. Every device has a dedicated link to a central device (hub or switch).
2. All traffic passes through the central device. A hub repeats to all ports; a switch forwards only to the destination port.
3. Most common LAN topology today (Ethernet over twisted pair, Wi-Fi with an AP).

### Ring
1. Each device connects to exactly two neighbours forming a closed loop.
2. Data travels in one direction (or two in dual ring), each node regenerates (repeats) the signal.
3. Access often controlled by a **token** — only the node holding the token may transmit (Token Ring, FDDI dual ring).

### Mesh
1. **Full mesh**: every node links directly to every other node. Number of links = **n(n-1)/2**, each node needs **n-1** ports.
2. **Partial mesh**: only some nodes have multiple links; used in WAN/internet backbones.
3. Traffic can take alternate paths if a link fails.

### Tree (hierarchical)
1. Star networks connected to a hierarchy of central devices (core, distribution, access switches).
2. A root node at the top; branches fan out. Combines bus-like backbone with star segments.

### Hybrid
Any combination of two or more topologies, e.g., star-bus, star-ring, or a star LAN at each site joined by a partial-mesh WAN.

## Key concepts / types

### Comparison

| Topology | Links for n nodes | Cost | Fault tolerance | Single point of failure | Troubleshooting | Typical use |
|---|---|---|---|---|---|---|
| Bus | 1 backbone + n drop lines | Lowest | Poor — backbone break kills network | Backbone cable | Hard | Legacy coax Ethernet |
| Star | n links | Medium | Good — one link fails, only that node lost | Central hub/switch | Easy | Modern LANs, Wi-Fi |
| Ring | n links | Medium | Poor in single ring (dual ring better) | Any node/link in single ring | Medium | Token Ring, FDDI, SONET |
| Mesh (full) | n(n-1)/2 | Highest | Excellent — redundant paths | None | Hard (many links) | WAN backbones, data center |
| Tree | n-1 | Medium-high | Medium — branch failure isolates subtree | Root / upper-level devices | Medium | Enterprise campus |
| Hybrid | Depends | Varies | Varies | Depends | Varies | Large organisations, internet |

### Mesh formula examples

| Nodes (n) | Links n(n-1)/2 | Ports per node (n-1) |
|---|---|---|
| 4 | 6 | 3 |
| 5 | 10 | 4 |
| 10 | 45 | 9 |
| 100 | 4950 | 99 |

### Physical vs logical

| Network | Physical topology | Logical topology |
|---|---|---|
| Ethernet with hub | Star | Bus (shared medium, broadcast) |
| Ethernet with switch | Star | Point-to-point per port (switched) |
| Token Ring (802.5) with MAU | Star | Ring (token passed in sequence) |
| Wi-Fi | Star (clients to AP) | Shared medium (bus-like, CSMA/CA) |
| FDDI | Dual ring | Ring |

## Real-world example

A typical office: each floor's PCs connect to an access switch (**star**), floor switches uplink to distribution and core switches (**tree**), core switches and WAN routers interconnect with redundant links (**partial mesh**). Overall the network is a **hybrid** topology.

## Advantages / Disadvantages

| Topology | Advantages | Disadvantages |
|---|---|---|
| Bus | Cheap, little cable, easy to extend | Collisions, backbone SPOF, hard to locate faults, limited length/nodes |
| Star | Easy install/troubleshoot, failure isolation | More cable, central device SPOF |
| Ring | Orderly access, no collisions (token), equal access | One break disrupts ring (single), adding nodes disrupts network |
| Mesh | Redundancy, robust, privacy (dedicated links), no traffic sharing | Expensive, complex cabling, many ports |
| Tree | Scalable, hierarchical management | Root dependency, much cabling |
| Hybrid | Flexible, reliable | Complex design and cost |

## Key points to remember

- Physical = wiring layout; logical = data-flow path.
- Full mesh links = n(n-1)/2; ports per device = n-1.
- Star is most common; SPOF is the central switch.
- Bus requires terminators at both ends; uses CSMA/CD.
- Ring uses token passing; FDDI uses dual counter-rotating rings for fault tolerance.
- Tree = hierarchy of stars; hybrid = mix of topologies.
- Ethernet via hub: physical star, logical bus. Token Ring via MAU: physical star, logical ring.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
