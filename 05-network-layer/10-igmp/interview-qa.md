# IGMP (Internet Group Management Protocol) — Interview Questions & Answers

## Basic

### Q1. What is IGMP used for?
IGMP lets IPv4 hosts tell their local multicast router which multicast groups they want to receive, and lets the router track whether any members remain on each interface. It runs directly over IP (protocol 2) with TTL 1.

### Q2. What is the multicast address range?
Class D, 224.0.0.0/4 (224.0.0.0 – 239.255.255.255). 224.0.0.0/24 is link-local (not routed), 232.0.0.0/8 is for SSM, 239.0.0.0/8 is administratively scoped (private).

### Q3. Unicast vs broadcast vs multicast?
Unicast: one sender to one receiver. Broadcast: to all hosts on a subnet (IPv4 only, not routed). Multicast: one sender to a group of interested receivers, possibly across routers, sender sends one copy and the network replicates.

### Q4. What are the IGMP message types?
Membership Query (general, group-specific, group-and-source-specific), Membership Report (join / still interested), and Leave Group (v2). Type values: 0x11 query, 0x12 v1 report, 0x16 v2 report, 0x17 leave, 0x22 v3 report.

### Q5. What is the IPv6 equivalent of IGMP?
MLD (Multicast Listener Discovery), carried in ICMPv6. MLDv1 corresponds to IGMPv2 and MLDv2 to IGMPv3.

## Intermediate

### Q6. Compare IGMP v1, v2 and v3.
| | v1 | v2 | v3 |
|---|---|---|---|
| Leave | Timeout | Leave Group message | State-change report |
| Queries | General | + Group-specific | + Group-and-source-specific |
| Querier election | No | Lowest IP | Lowest IP |
| Source filtering | No | No | Yes (INCLUDE/EXCLUDE), enables SSM |

### Q7. What is IGMP snooping?
A switch feature that inspects IGMP messages to learn which ports have members of which group, so multicast is forwarded only to those ports instead of flooding the whole VLAN. It requires a querier (router or switch snooping-querier) to keep the table alive.

### Q8. How does a router know when the last member left?
In v2, a host sends Leave to 224.0.0.2. The router sends Group-Specific Queries (last member query count, default 2, interval 1 s). If no report arrives, it stops forwarding the group. In v1 the router waits for the group membership timeout (~260 s).

### Q9. What is report suppression?
In v1/v2, hosts wait a random delay before answering a query; if they hear another host's report for the same group first, they skip their own, since the router only needs to know at least one member exists. IGMPv3 removes suppression because reports go to 224.0.0.22 and routers track per-host source lists.

### Q10. Why does multicast need PIM in addition to IGMP?
IGMP only works on the local link between hosts and the first-hop router. To deliver multicast across a routed network, routers must build distribution trees — PIM-SM (with a Rendezvous Point, shared and shortest-path trees), PIM-DM (flood and prune), or PIM-SSM (source trees joined directly using IGMPv3 source info).

## Advanced

### Q11. Multicast video floods all ports on a switch and slows the network. How do you fix it?
Enable IGMP snooping on the VLAN; make sure there is an IGMP querier (enable the PIM/IGMP on the router SVI or configure an IGMP snooping querier on the switch). Verify with `show ip igmp snooping groups`. Optionally enable immediate-leave on single-host ports and storm control as a safeguard.

### Q12. Two multicast groups 224.1.1.1 and 239.1.1.1 are on the same VLAN. What problem can occur?
Both map to MAC 01:00:5E:01:01:01 (only the low 23 bits are used, 32:1 overlap). NICs and L2-only switches can't distinguish them, so hosts receive unwanted traffic and must filter in software. Choose group addresses that don't overlap in the low 23 bits.

### Q13. Design IPTV delivery for an ISP.
Use SSM (232/8) with IGMPv3 from set-top boxes so they join (S,G) directly; PIM-SSM in the core (no RP). IGMP snooping/proxy on access switches and DSLAMs, fast leave for quick channel change, per-subscriber channel limits, QoS marking for video, and redundant sources with anycast or MoFRR for resilience.

### Q14. Hosts join a group but receive nothing from a remote source. How do you troubleshoot?
1. On the first-hop router: `show ip igmp groups` (did it see the join?).
2. `show ip mroute` for (*,G) and (S,G) entries and correct incoming/outgoing interfaces.
3. Check RPF: the route back to the source must point to the interface where traffic arrives.
4. Verify RP configuration and reachability (PIM-SM) and `ip pim` on all interfaces on the path.
5. Check TTL of the source stream (too low drops it), ACLs and firewalls.

### Q15. What security concerns exist with IGMP?
Spoofed joins can pull large streams onto a segment (DoS), rogue queriers can disrupt membership, and anyone can join ASM groups. Mitigations: IGMP filtering/profiles per port, max groups per port, limit querier to trusted routers, use SSM (IGMPv3) so receivers specify trusted sources, and ACLs on multicast sources.
