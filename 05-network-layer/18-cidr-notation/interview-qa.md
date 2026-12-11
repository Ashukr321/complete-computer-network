# CIDR Notation — Interview Questions & Answers

## Basic

### Q1. What is CIDR?
Classless Inter-Domain Routing (RFC 4632): an addressing scheme where a network is written as `address/prefix-length` and the prefix can be any length, instead of fixed Class A/B/C boundaries. It allows right-sized allocations and route aggregation.

### Q2. Why did CIDR replace classful addressing?
Classful addressing offered only /8, /16 and /24 blocks, wasting addresses (a 300-host org needed a whole Class B of 65,534 hosts) and exhausting Class B space, while thousands of Class C networks bloated Internet routing tables. CIDR allows any block size and lets providers aggregate many networks into one route.

### Q3. Convert /20 to a dotted mask and wildcard.
20 ones = 255.255.240.0 (third octet: 4 ones = 11110000 = 240). Wildcard = 255.255.255.255 − 255.255.240.0 = 0.0.15.255.

### Q4. How many addresses and usable hosts are in a /27 and a /22?
/27: 2^5 = 32 addresses, 30 usable. /22: 2^10 = 1,024 addresses, 1,022 usable.

### Q5. What do 0.0.0.0/0 and /32 mean?
`0.0.0.0/0` matches every IPv4 address: the default route, or "anywhere" in a firewall or security group rule. `/32` matches exactly one address: a host route, loopback, or single-IP rule.

## Intermediate

### Q6. Find network, broadcast, first and last host for 172.16.45.130/26.
Mask 255.255.255.192, block size 256 − 192 = 64 in the 4th octet. 130 falls in 128 – 191. Network 172.16.45.128, first host .129, last host .190, broadcast .191, 62 usable hosts.

### Q7. Summarise 10.1.4.0/24, 10.1.5.0/24, 10.1.6.0/24 and 10.1.7.0/24.
Third octets 4 – 7 are 00000100 – 00000111; the first 6 bits match, so the prefix is 16 + 6 = 22: **10.1.4.0/22**. It covers exactly those four networks (10.1.4.0 – 10.1.7.255).

### Q8. What is longest prefix match?
When multiple routing entries contain the destination, the router uses the one with the longest prefix (most specific). For 10.1.5.70 with routes /8, /16, /24 and 10.1.5.64/26, the /26 wins. The default route /0 is used only when nothing else matches.

### Q9. What is special about /31 and /30?
/30 has 4 addresses with 2 usable, the traditional choice for point-to-point links. /31 (RFC 3021) has 2 addresses and both are usable, because a point-to-point link needs no network or broadcast address; it halves address use on router links.

### Q10. What prefix lengths are standard in IPv6?
/64 for a single LAN (needed for SLAAC), /48 for a site (65,536 /64s), /56 commonly for homes (256 /64s), /127 for point-to-point links, /128 for a single host. There is no broadcast, so no addresses are subtracted.

## Advanced

### Q11. Can 10.1.2.0/24 through 10.1.5.0/24 be summarised as one prefix?
No. Third octets 2 – 5 share only 5 leading bits, giving 10.1.0.0/21, which also covers 10.1.0, 1, 6 and 7 (not owned), so it would attract traffic you cannot deliver. A /22 must start on a multiple of 4, and 2 is not. The correct minimal summary is two routes: 10.1.2.0/23 and 10.1.4.0/23.

### Q12. Given routes 0.0.0.0/0 → ISP, 10.0.0.0/8 → R1, 10.1.0.0/16 → R2, 10.1.4.0/22 → R3, 10.1.5.0/24 → R4, 10.1.5.64/26 → R5, where do 10.1.5.200, 10.1.6.9 and 10.200.0.1 go?
- 10.1.5.200: not in .64 – .127, so the /26 fails; /24 matches → R4.
- 10.1.6.9: in 10.1.4.0 – 10.1.7.255 but not 10.1.5.x → /22 → R3.
- 10.200.0.1: only /8 and /0 match → R1.

### Q13. You need subnets for 4 departments of 500 hosts each from 172.20.0.0/16. Which prefix and what ranges?
500 hosts need 9 host bits (2^9 − 2 = 510), so /23 (block of 2 in the 3rd octet). Subnets: 172.20.0.0/23 (hosts .0.1 – .1.254, broadcast 172.20.1.255), 172.20.2.0/23, 172.20.4.0/23, 172.20.6.0/23. Together they aggregate to 172.20.0.0/21 for advertisement.

### Q14. An AWS team created two VPCs, both 10.0.0.0/16, and now VPC peering fails. Why, and how should they plan CIDRs?
Peering (and Transit Gateway or VPN routing) requires non-overlapping CIDRs; with identical ranges a route to 10.0.x.x is ambiguous. They must re-create one VPC with a different range or add a secondary non-overlapping CIDR and move workloads. Plan up front: allocate each VPC a distinct block (10.0.0.0/16, 10.1.0.0/16...) that also avoids on-premises ranges, and size subnets remembering that AWS reserves 5 IPs per subnet (a /24 gives 251 usable, a /28 only 11).

### Q15. A security audit flags a security group rule "TCP 22 from 0.0.0.0/0". What does it mean and what should you change?
`0.0.0.0/0` means any IPv4 address on the Internet can attempt SSH, exposing the host to brute-force and exploit scans. Restrict the source to a specific CIDR such as the office egress IP (`203.0.113.10/32`) or the VPN range, or remove the rule and use a bastion or session-manager style access. Check `::/0` for IPv6 too.
