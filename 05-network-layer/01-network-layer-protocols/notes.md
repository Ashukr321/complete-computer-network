# Network Layer Protocols

> Network Layer (OSI Layer 3) · Topic 1

## Definition

The **network layer** (OSI Layer 3) moves **packets** from a source host to a destination host across multiple networks. It provides **logical addressing** (IP addresses), **routing** (computing paths), **forwarding** (moving packets out the right interface) and, in IPv4, **fragmentation**. Routers are Layer 3 devices.

## How it works (functions)

1. **Logical addressing** - every interface gets an IP address (IPv4 32-bit, IPv6 128-bit) independent of the hardware (MAC) address.
2. **Encapsulation** - transport segment wrapped in an IP header (source/destination IP, TTL, protocol).
3. **Routing (control plane)** - routers run routing protocols (OSPF, BGP...) or use static routes to build a routing table (RIB) and forwarding table (FIB).
4. **Forwarding (data plane)** - for each packet, the router looks up the destination IP in the FIB using **longest prefix match**, decrements TTL, recomputes the IPv4 header checksum, and sends it out the chosen interface toward the next hop.
5. **Fragmentation and reassembly** - if a packet exceeds the next link's MTU, IPv4 routers may fragment it (unless DF bit set); reassembly happens only at the destination. IPv6 routers never fragment - only the source does, using Path MTU Discovery.
6. **Error reporting / diagnostics** - ICMP reports unreachable destinations, TTL expiry, "fragmentation needed".

## Key concepts / protocols

### Core protocols

| Protocol | Purpose | Notes |
|----------|---------|-------|
| IPv4 (RFC 791) | Addressing and delivery | 32-bit, 20-60 byte header, fields: Version, IHL, DSCP/ECN, Total Length, Identification, Flags (DF/MF), Fragment Offset, TTL, Protocol (6 TCP, 17 UDP, 1 ICMP), Header Checksum, Src, Dst |
| IPv6 (RFC 8200) | Successor to IPv4 | 128-bit, fixed 40-byte header, Flow Label, Hop Limit, Next Header, extension headers, no header checksum, no router fragmentation, SLAAC |
| ICMP (RFC 792) / ICMPv6 (RFC 4443) | Errors and diagnostics | Echo request/reply (ping, type 8/0), Destination Unreachable (3), Time Exceeded (11, used by traceroute), Redirect (5). ICMPv6 also does Neighbor Discovery |
| IGMP (RFC 3376, v3) | IPv4 multicast group membership between hosts and local router | IPv6 uses MLD |
| ARP (RFC 826) | Resolve IPv4 address to MAC on a LAN | Sits at the L2/L3 boundary; IPv6 replaces it with NDP |
| IPsec | Encrypt/authenticate IP packets | AH (protocol 51), ESP (protocol 50), IKEv2 on UDP 500/4500; transport vs tunnel mode; used in site-to-site VPNs |

### IPv4 vs IPv6

| Feature | IPv4 | IPv6 |
|---------|------|------|
| Address size | 32 bits (~4.3 billion) | 128 bits (~3.4 x 10^38) |
| Notation | Dotted decimal `192.168.1.10` | Hex colon `2001:db8::1` |
| Header | 20-60 bytes, variable | 40 bytes fixed + extension headers |
| Checksum | Yes | No (relies on L2/L4) |
| Fragmentation | Routers and source | Source only (PMTUD) |
| Address config | DHCP / manual | SLAAC, DHCPv6 |
| Address resolution | ARP (broadcast) | NDP (ICMPv6 multicast) |
| Broadcast | Yes | No (multicast/anycast) |
| NAT | Widely used | Not needed |
| Min MTU | 576 (must reassemble) | 1280 |

### Routing protocols

| Protocol | Type | Algorithm | Metric | Transport | Notes |
|----------|------|-----------|--------|-----------|-------|
| RIP v2 | IGP, distance-vector | Bellman-Ford | Hop count (max 15, 16 = infinity) | UDP 520 | Updates every 30 s, slow convergence |
| OSPF | IGP, link-state | Dijkstra (SPF) | Cost (based on bandwidth) | IP protocol 89 | Areas (backbone area 0), LSAs, fast convergence |
| EIGRP | IGP, advanced distance-vector (hybrid) | DUAL | Composite (bandwidth, delay) | IP protocol 88 | Originally Cisco proprietary, feasible successors |
| IS-IS | IGP, link-state | Dijkstra | Cost | Directly over L2 | Used by large ISPs |
| BGP-4 | EGP, path-vector | Best-path selection by policy | Attributes (LOCAL_PREF, AS_PATH length, MED...) | TCP 179 | Routes between Autonomous Systems; the Internet's routing protocol |

**IGP vs EGP**: IGP (Interior Gateway Protocol) routes *within* one Autonomous System (AS) and optimizes for shortest/fastest path. EGP (Exterior Gateway Protocol, i.e. BGP) routes *between* ASes and optimizes for **policy** (business relationships), scalability and loop prevention via AS_PATH.

### Distance-vector vs link-state

| Aspect | Distance-vector (RIP) | Link-state (OSPF, IS-IS) |
|--------|----------------------|--------------------------|
| Knowledge | Only neighbors' distance to each destination ("routing by rumor") | Full topology map of the area |
| Shares | Whole routing table with neighbors | Link-state advertisements flooded to all routers |
| Algorithm | Bellman-Ford | Dijkstra shortest path first |
| Updates | Periodic (RIP: 30 s) | Triggered, on change |
| Convergence | Slow; count-to-infinity problem | Fast |
| Loop prevention | Split horizon, route poisoning, hold-down timers | Inherent (consistent topology) |
| Resources | Low CPU/memory | Higher CPU/memory |
| Scale | Small networks | Large, hierarchical (areas) |

### Routing table lookup: longest prefix match

The router selects the route with the **most specific (longest) prefix** that matches the destination. Ties in prefix length are broken by administrative distance, then metric.

```text
Routing table:
  Prefix              Next hop      Interface
  0.0.0.0/0           203.0.113.1   eth0   (default route)
  10.0.0.0/8          10.255.0.1    eth1
  10.1.0.0/16         10.1.255.1    eth2
  10.1.2.0/24         10.1.2.254    eth3

Destination 10.1.2.77  -> matches /0, /8, /16, /24 -> choose 10.1.2.0/24 (eth3)
Destination 10.1.9.5   -> matches /0, /8, /16       -> choose 10.1.0.0/16 (eth2)
Destination 8.8.8.8    -> matches /0 only           -> default route (eth0)
```

```bash
ip route show              # Linux routing table
ip route get 10.1.2.77     # which route would be used
traceroute 8.8.8.8         # hops via ICMP Time Exceeded
```

## Real-world example

A packet from your laptop (192.168.1.10) to 142.250.x.x: the laptop sees the destination is off-subnet, ARPs for the default gateway's MAC, and sends the frame to the home router. The router NATs the source to the public IP and forwards to the ISP. The ISP's routers use OSPF/IS-IS internally to reach their border router, which uses **BGP** routes learned from Google's AS15169 to pick the exit. Each hop does longest prefix match and decrements TTL; `traceroute` reveals these hops.

## Advantages / Disadvantages

| Advantage | Disadvantage |
|-----------|--------------|
| Hierarchical addressing and route aggregation scale to the whole Internet | Best-effort: no delivery, ordering or timing guarantees |
| Dynamic routing adapts to failures | Misconfigured BGP can cause global outages/hijacks |
| Independent of link technology | IPv4 exhaustion -> NAT complexity; slow IPv6 adoption |

## Key points to remember

- Network layer = host-to-host delivery; routing (control plane) vs forwarding (data plane).
- Longest prefix match decides the route; 0.0.0.0/0 is the default route.
- IPv6: 40-byte fixed header, no checksum, no router fragmentation, NDP instead of ARP.
- ICMP: ping (echo 8/0), traceroute (Time Exceeded 11), PMTUD (Frag Needed, type 3 code 4).
- RIP = distance-vector, hop count max 15, UDP 520. OSPF = link-state, Dijkstra, IP proto 89. BGP = path-vector, TCP 179, between ASes.
- IGP inside an AS (performance), EGP between ASes (policy).
- IPsec ESP (50) gives confidentiality+integrity; AH (51) integrity only, breaks with NAT.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
