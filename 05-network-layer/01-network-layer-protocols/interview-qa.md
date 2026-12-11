# Network Layer Protocols — Interview Questions & Answers

## Basic

### Q1. What are the functions of the network layer?
Logical addressing (IP), routing (building paths), forwarding (per-packet next-hop selection), fragmentation/reassembly (IPv4), and error reporting via ICMP. It provides best-effort host-to-host delivery.

### Q2. Routing vs forwarding?
Routing is the control-plane process of computing routes (via OSPF, BGP, static config) and building the routing table. Forwarding is the data-plane action of looking up each packet's destination in the forwarding table and sending it out the correct interface - done in hardware at line rate.

### Q3. What is ICMP used for?
Error and diagnostic messages: Echo Request/Reply (ping), Destination Unreachable, Time Exceeded (traceroute), Fragmentation Needed (Path MTU Discovery), Redirect. ICMP is carried inside IP (protocol 1).

### Q4. Name the key differences between IPv4 and IPv6.
128-bit vs 32-bit addresses, fixed 40-byte header, no header checksum, no fragmentation by routers, no broadcast (multicast/anycast), NDP instead of ARP, SLAAC autoconfiguration, built-in IPsec support (optional in practice), no need for NAT.

### Q5. What is the difference between an IGP and an EGP?
IGP (RIP, OSPF, EIGRP, IS-IS) runs within a single autonomous system and optimizes for best path by metric. EGP (BGP) runs between autonomous systems and selects routes based on policy and AS paths.

## Intermediate

### Q6. Explain longest prefix match.
When multiple routes match a destination, the router picks the one with the longest subnet mask (most specific). For 10.1.2.5 with routes 10.0.0.0/8 and 10.1.2.0/24, the /24 wins. The default route 0.0.0.0/0 matches everything and is used only if nothing more specific matches.

### Q7. Distance-vector vs link-state routing?
Distance-vector (RIP): routers share their tables with neighbors periodically, use Bellman-Ford, know only next hop + distance, converge slowly, suffer count-to-infinity. Link-state (OSPF): routers flood link-state advertisements, each builds the full topology and runs Dijkstra, converge fast, need more CPU/memory.

### Q8. What is the count-to-infinity problem and how is it mitigated?
In distance-vector protocols, after a link fails, routers may keep advertising stale routes to each other, incrementing the metric slowly until reaching "infinity" (16 in RIP). Mitigations: split horizon, poison reverse, route poisoning, triggered updates, hold-down timers.

### Q9. Why is IPv4 fragmentation considered harmful and how does IPv6 handle it?
Loss of any fragment loses the whole packet, reassembly consumes resources (DoS vector), firewalls/NAT can't see ports in non-first fragments. IPv6 forbids router fragmentation; the source uses Path MTU Discovery (ICMPv6 Packet Too Big) and a Fragment extension header if needed. Min IPv6 MTU is 1280.

### Q10. What does ARP do and why is it called a boundary protocol?
ARP maps an IPv4 address to a MAC address on the local link via broadcast request and unicast reply, cached in the ARP table. It serves Layer 3 (IP) but is carried directly in Layer 2 frames (EtherType 0x0806), so it sits between the layers.

## Advanced

### Q11. Why does BGP run over TCP and use path-vector instead of link-state?
BGP needs reliable, ordered delivery of large incremental updates between peers, so it uses TCP 179 instead of building reliability itself. Link-state would require every AS to share its full internal topology (privacy, scale issues for ~1M prefixes). Path-vector carries the AS_PATH, enabling policy decisions and loop detection (reject routes containing your own ASN).

### Q12. Users report a site is unreachable from your network only; traceroute stops at your border router. How do you troubleshoot?
- `ip route get <dst>` / `show ip route <dst>`: is there a route? Default route present?
- Check BGP: is the prefix received from upstream (`show ip bgp <prefix>`)? Filtered by policy or max-prefix?
- Check ACLs/firewalls on egress, NAT pool exhaustion.
- Verify return path (asymmetric routing, uRPF drops).
- Check for a more specific bogus route (longest prefix match picking a blackhole).

### Q13. What is a BGP hijack and how can it be prevented?
An AS announces prefixes it does not own (or more specific ones), and because of longest prefix match, traffic gets diverted (e.g. 2008 Pakistan Telecom and YouTube). Prevention: RPKI with Route Origin Validation (ROAs), prefix filtering (IRR), max-prefix limits, BGPsec (limited deployment), monitoring services.

### Q14. Large file uploads hang but small requests work over a VPN. What's the cause?
Classic **PMTU black hole**: the VPN (IPsec/GRE) overhead lowers the effective MTU; packets with DF set exceed it, the router sends ICMP Fragmentation Needed, but a firewall blocks ICMP, so the sender never reduces packet size. Fix: allow ICMP type 3 code 4 (ICMPv6 type 2), clamp TCP MSS on the tunnel (`iptables ... --clamp-mss-to-pmtu`), or lower interface MTU.

### Q15. IPsec transport mode vs tunnel mode, AH vs ESP?
Transport mode protects only the payload, original IP header kept (host-to-host). Tunnel mode encapsulates the entire original packet in a new IP header (gateway-to-gateway site-to-site VPN). ESP (50) provides encryption + integrity; AH (51) provides integrity/authentication of the whole packet including IP header, which breaks with NAT - so ESP (with NAT-T on UDP 4500) is used in practice.
