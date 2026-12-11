# Ad Hoc Network

> Network Fundamentals · Topic 6

## Definition

An **ad hoc network** is a **decentralized wireless network** in which devices (nodes) communicate **directly with each other without any pre-existing infrastructure** such as access points, base stations or routers. Each node acts as both a **host** and a **router**, forwarding packets for other nodes. When nodes are mobile and connections change dynamically, it is called a **MANET (Mobile Ad hoc NETwork)**; the IETF MANET working group standardized routing protocols such as AODV (RFC 3561), OLSR (RFC 3626), DSR (RFC 4728) and DSDV (Perkins and Bhagwat, 1994). In Wi-Fi, ad hoc mode is the **IBSS (Independent Basic Service Set)** defined in IEEE 802.11.

## How it works

1. Nodes power on and configure the same channel and network identifier (SSID/IBSS, or mesh ID).
2. Nodes discover neighbors within radio range (beacons/HELLO messages).
3. To reach a node outside direct range, a **routing protocol** finds a **multi-hop** path through intermediate nodes.
4. Intermediate nodes forward packets (store-and-forward), consuming their own battery and bandwidth.
5. When nodes move or fail, links break; the routing protocol detects this (missing HELLOs, link-layer feedback) and repairs routes.
6. Nodes may need self-configured addresses (link-local / auto-configuration) since there is no DHCP server.

## Key concepts / types

### Characteristics

| Characteristic | Meaning |
|---|---|
| No infrastructure | No AP, base station or central controller |
| Self-organizing / self-healing | Nodes discover and repair routes automatically |
| Multi-hop | Packets relayed through intermediate nodes |
| Dynamic topology | Nodes join, leave and move frequently |
| Peer-to-peer | Every node is equal; acts as host and router |
| Resource constrained | Limited battery, CPU, bandwidth |
| Shared wireless medium | Interference, hidden/exposed terminal problems |
| Rapid deployment | Can be set up anywhere in minutes |

### Types

| Type | Full form | Description / example |
|---|---|---|
| **MANET** | Mobile Ad hoc Network | General mobile nodes: soldiers' radios, disaster rescue teams |
| **VANET** | Vehicular Ad hoc Network | Vehicle-to-vehicle (V2V) and vehicle-to-infrastructure (V2I) — collision warnings; IEEE 802.11p / C-V2X |
| **WSN** | Wireless Sensor Network | Many low-power sensors sending data to a sink — environment, agriculture; Zigbee (802.15.4) |
| **FANET** | Flying Ad hoc Network | Drone (UAV) swarms communicating among themselves |
| WMN | Wireless Mesh Network | Partly fixed mesh routers + clients (community Wi-Fi, 802.11s) |
| SPAN | Smartphone Ad hoc Network | Phones using Wi-Fi Direct/Bluetooth (e.g. offline messaging apps) |
| iMANET | Internet-based MANET | MANET nodes connected to the Internet through gateways |

### Routing protocols

| Category | How it works | Protocols | Pros | Cons |
|---|---|---|---|---|
| **Proactive (table-driven)** | Every node maintains routes to all destinations, periodic updates | **DSDV** (Destination-Sequenced Distance Vector — Bellman-Ford with sequence numbers to avoid loops), **OLSR** (Optimized Link State Routing — uses Multipoint Relays, MPRs, to reduce flooding) | Route available immediately, low latency | Constant control overhead, poor with high mobility |
| **Reactive (on-demand)** | Discover routes only when needed by flooding a route request | **AODV** (Ad hoc On-demand Distance Vector — RREQ / RREP / RERR, hop-by-hop routing tables, sequence numbers), **DSR** (Dynamic Source Routing — full path in packet header, route cache) | Low overhead when idle, scales with mobility | Route discovery delay, flooding on discovery |
| **Hybrid** | Proactive within a local zone, reactive outside | **ZRP** (Zone Routing Protocol — IARP inside zone radius, IERP across zones with bordercasting) | Balances overhead and latency | Complex, zone radius tuning |

### AODV route discovery

1. Source broadcasts **RREQ** (Route Request) with destination, sequence numbers, hop count.
2. Each intermediate node records a **reverse route** to the source and rebroadcasts (if not seen before).
3. Destination (or a node with a fresh enough route) unicasts **RREP** (Route Reply) back along the reverse path; nodes set up **forward routes**.
4. Data flows; HELLO messages monitor links.
5. On link break, a **RERR** (Route Error) is sent upstream, and the source re-discovers.

### Infrastructure mode vs ad hoc mode

| Aspect | Infrastructure mode (BSS/ESS) | Ad hoc mode (IBSS / MANET) |
|---|---|---|
| Central device | Access point required | None |
| Communication | All traffic via the AP | Direct peer-to-peer, multi-hop |
| Setup | Planned, AP configured | Spontaneous, quick |
| Coverage | AP range, extended with more APs | Extends with node density and relaying |
| Internet access | AP connected to wired LAN/router | Needs a gateway node |
| Management/security | Centralized (WPA2/WPA3-Enterprise, 802.1X) | Distributed, harder |
| Scalability | High | Limited (routing overhead) |
| Example | Home/office Wi-Fi | Wi-Fi Direct, military radios, sensor fields |

### Challenges and security

| Challenge | Detail |
|---|---|
| Dynamic topology | Frequent route breaks, packet loss |
| Limited bandwidth and battery | Relaying drains energy; need power-aware routing |
| Hidden / exposed terminal problems | Collisions without detection; RTS/CTS helps |
| Scalability | Flooding and control traffic grow with node count |
| QoS | Hard to guarantee delay or throughput |
| Addressing | No DHCP; duplicate address risk |
| **Security** | No central authority, open medium, nodes may be compromised |

Common attacks: **black hole** (node falsely advertises best route then drops packets), **gray hole** (selective dropping), **wormhole** (two colluding nodes tunnel packets to fake a short path), **Sybil** (one node claims many identities), **rushing attack** (fast forwarding of RREQs), eavesdropping, spoofing, jamming, routing table poisoning. Defenses: secure routing protocols (SAODV, ARAN), encryption and authentication, intrusion detection based on trust/reputation, packet leashes against wormholes.

## Real-world example

After an earthquake destroys cellular towers, rescue teams carry radios forming a MANET: each radio relays messages for others so a team deep in the rubble can reach the command post through intermediate teams. Similarly, Wi-Fi Direct lets a phone send files directly to a printer or another phone with no router, and drone swarms (FANET) share positions to fly in formation.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| No infrastructure cost, fast deployment | Limited range per hop, throughput drops with hops |
| Robust: no single point of failure | Frequent route changes, higher latency |
| Works where infrastructure is absent/destroyed | Battery drain from relaying |
| Self-configuring, flexible | Difficult security and key management |
| Coverage grows with nodes | Poor scalability, hard QoS |

## Key points to remember

- Ad hoc = infrastructure-less, peer-to-peer, every node is a router; 802.11 IBSS.
- MANET = mobile ad hoc; types: VANET (vehicles), WSN (sensors), FANET (drones), WMN (mesh).
- Proactive: DSDV, OLSR (MPRs). Reactive: AODV (RREQ/RREP/RERR), DSR (source routing). Hybrid: ZRP.
- Sequence numbers in DSDV/AODV prevent routing loops and stale routes.
- Infrastructure mode needs an AP; ad hoc mode doesn't.
- Challenges: mobility, battery, bandwidth, hidden terminal, scalability, security.
- Attacks: black hole, gray hole, wormhole, Sybil, rushing.
- References: [RFC 3561 (AODV)](https://www.rfc-editor.org/rfc/rfc3561), [RFC 3626 (OLSR)](https://www.rfc-editor.org/rfc/rfc3626), [Wikipedia – Wireless ad hoc network](https://en.wikipedia.org/wiki/Wireless_ad_hoc_network).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
