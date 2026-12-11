# NAT vs PAT — Interview Questions & Answers

## Basic

### Q1. What is NAT?
Network Address Translation rewrites IP addresses in packet headers at a router, typically translating private inside addresses to public addresses so they can communicate on the Internet (RFC 3022).

### Q2. What is PAT?
Port Address Translation (NAT overload/NAPT) maps many private hosts to one public IP by also translating the source port. The router tracks each flow by IP + port.

### Q3. Types of NAT?
Static NAT (1:1 fixed), Dynamic NAT (1:1 from a pool, temporary), PAT/overload (many:1 using ports). Port forwarding is a static PAT entry.

### Q4. Why was NAT introduced?
To slow IPv4 address exhaustion: whole private networks (RFC 1918) can share few public IPs. Secondary benefits are hiding internal addressing and easier ISP changes.

### Q5. Does NAT work at Layer 3 or Layer 4?
Basic NAT modifies Layer 3 (IP addresses). PAT also modifies Layer 4 (TCP/UDP ports), and both recompute checksums.

## Intermediate

### Q6. Static NAT vs Dynamic NAT vs PAT?
| | Static | Dynamic | PAT |
|---|---|---|---|
| Mapping | 1:1 fixed | 1:1 pool | Many:1 |
| Ports changed | No | No | Yes |
| Inbound allowed | Yes | No | Only with forwarding |
Static for servers, PAT for client Internet access.

### Q7. Explain inside local, inside global, outside local, outside global.
Inside local: host's private IP. Inside global: public IP representing it. Outside global: real IP of the remote host. Outside local: remote host's IP as seen inside (usually same as outside global unless outside NAT is used).

### Q8. What happens when two inside hosts use the same source port with PAT?
The router assigns a different unused source port to the second flow (e.g. 51000 -> 51001) and records it, so return traffic can be distinguished.

### Q9. What is port forwarding?
A static mapping of a public IP:port to an inside IP:port, allowing inbound connections to an internal server behind PAT, e.g. `203.0.113.5:443 -> 192.168.1.50:443`. On Linux it is DNAT.

### Q10. Is NAT a security feature?
Not by design. PAT drops unsolicited inbound packets because no mapping exists, which gives some protection, but it does not inspect or filter traffic like a stateful firewall. Security should come from firewall rules.

## Advanced

### Q11. Why do VoIP and P2P apps have trouble with NAT, and how is it solved?
Peers know only their private address and NAT drops unsolicited inbound packets. Solutions: STUN to learn the public mapping, UDP hole punching, TURN relay when hole punching fails (symmetric NAT), ICE to choose the best path; UPnP/PCP to open ports; SIP ALGs.

### Q12. How does IPsec work through NAT?
AH fails because it authenticates the IP header, which NAT changes. ESP has no ports, so PAT can't multiplex it. **NAT-T** (RFC 3947/3948) detects NAT during IKE and encapsulates ESP in UDP port 4500.

### Q13. A user can't host a game server even after port forwarding. What could be wrong?
- ISP uses **CGNAT**: router's WAN IP is in 100.64.0.0/10 or private, so there's a second NAT.
- Double NAT with ISP modem + own router.
- Host firewall blocks the port, wrong internal IP (DHCP changed it - use a reservation), wrong protocol (TCP vs UDP).
- Test from outside, not from inside (hairpin NAT may not be supported).

### Q14. How many hosts can share one public IP with PAT?
Each protocol has about 64,000 usable ports per public IP, so roughly that many simultaneous flows (more with endpoint-dependent mapping since a port can be reused for different destinations). Busy networks or CGNAT use pools of public IPs and per-subscriber port blocks.

### Q15. Configure PAT on a Cisco router for 192.168.1.0/24 out of Gi0/1.
```
interface Gi0/0
 ip nat inside
interface Gi0/1
 ip nat outside
access-list 1 permit 192.168.1.0 0.0.0.255
ip nat inside source list 1 interface Gi0/1 overload
```
Verify with `show ip nat translations` and `show ip nat statistics`.
