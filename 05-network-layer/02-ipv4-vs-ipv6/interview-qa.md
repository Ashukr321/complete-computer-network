# IPv4 vs IPv6 — Interview Questions & Answers

## Basic

### Q1. What are the main differences between IPv4 and IPv6?
| | IPv4 | IPv6 |
|---|---|---|
| Address | 32-bit, dotted decimal | 128-bit, hex colon |
| Header | 20–60 B, checksum | 40 B fixed, no checksum |
| Broadcast | Yes | No (multicast) |
| Config | Manual/DHCP | SLAAC/DHCPv6 |
| Address resolution | ARP | NDP |
| Fragmentation | Source and routers | Source only |

### Q2. How many addresses do IPv4 and IPv6 provide?
IPv4: 2^32 ≈ 4.3 billion. IPv6: 2^128 ≈ 3.4 × 10^38.

### Q3. How do you shorten an IPv6 address?
Remove leading zeros in each group and replace one consecutive run of all-zero groups with `::`. `2001:0db8:0000:0000:0000:0000:0000:0001` -> `2001:db8::1`. `::` can appear only once.

### Q4. What is the IPv6 loopback and link-local range?
Loopback `::1`. Link-local `fe80::/10`, automatically configured on every IPv6 interface and used for NDP and routing next hops.

### Q5. Why was IPv6 developed?
IPv4 address exhaustion, plus a simpler header, built-in autoconfiguration, no need for NAT, better multicast and extension-header based options.

## Intermediate

### Q6. Why does IPv6 have no broadcast?
Broadcast disturbs every host on a segment. IPv6 uses targeted multicast instead: all-nodes `ff02::1`, all-routers `ff02::2`, and solicited-node multicast for neighbor discovery, so only interested hosts process packets.

### Q7. What is SLAAC?
Stateless Address Autoconfiguration: host builds a link-local address, sends a Router Solicitation, receives a Router Advertisement with the /64 prefix, and forms its global address from prefix + interface ID (EUI-64 or random), verified with DAD. No DHCP server needed.

### Q8. Why was the header checksum removed in IPv6?
Link layers (Ethernet CRC) and transport layers (TCP/UDP checksums, mandatory for UDP in IPv6) already detect errors. Removing it saves routers from recomputing it on every hop when Hop Limit changes.

### Q9. How does fragmentation differ in IPv6?
Routers never fragment; they drop oversized packets and send ICMPv6 Packet Too Big. Only the source fragments using a Fragment extension header, after Path MTU Discovery. Minimum MTU is 1280 bytes.

### Q10. What is the Flow Label?
A 20-bit field that lets the source mark packets belonging to the same flow so routers can handle them consistently (e.g. ECMP hashing, QoS) without inspecting transport headers.

## Advanced

### Q11. Explain IPv4-to-IPv6 transition techniques.
- **Dual stack**: run both, prefer IPv6 (Happy Eyeballs).
- **Tunneling**: IPv6 encapsulated in IPv4 (6in4 protocol 41, 6rd, GRE; Teredo/6to4 deprecated).
- **Translation**: NAT64 + DNS64 so IPv6-only clients reach IPv4 servers via `64:ff9b::/96`; 464XLAT on mobile networks.

### Q12. IPv6 site works from home but some large downloads hang over a VPN. What could be wrong?
Likely Path MTU Discovery failure: a firewall is blocking ICMPv6 Packet Too Big, so large packets over the lower-MTU tunnel are silently dropped. Fix: allow ICMPv6 type 2 (and NDP types), or clamp MSS on the tunnel.

### Q13. Is IPv6 more secure than IPv4 because of IPsec?
Not inherently. IPsec was mandatory to implement originally but is not automatically used. IPv6 removes NAT, so hosts may be directly reachable; firewalls must filter. New risks include rogue Router Advertisements (use RA Guard), NDP spoofing, and extension-header evasion.

### Q14. How is an EUI-64 interface ID generated and why are privacy addresses used?
Take the 48-bit MAC, insert `FFFE` in the middle, flip the 7th (U/L) bit: `00:1A:2B:3C:4D:5E` -> `021a:2bff:fe3c:4d5e`. Because it exposes the MAC and lets a device be tracked across networks, OSes use random/temporary interface IDs (RFC 8981, RFC 7217).

### Q15. A dual-stack website loads slowly for some users but fast with IPv4 forced. Why?
Clients try IPv6 first (AAAA record) and the IPv6 path is broken or slow (bad route, filtered, MTU issue), so they wait for a timeout before falling back to IPv4. Fix the IPv6 path; Happy Eyeballs reduces but doesn't eliminate the delay. Check with `curl -6` vs `curl -4` and `traceroute -6`.
