# ICMP (Internet Control Message Protocol) — Interview Questions & Answers

## Basic

### Q1. What is ICMP and at which layer does it work?
ICMP (RFC 792) is a Network-layer protocol used for error reporting and diagnostics in IP networks. It is carried inside IP with protocol number 1 (ICMPv6 uses next header 58). It has no ports and does not transport user data.

### Q2. Does ping use TCP or UDP?
Neither. Ping uses ICMP Echo Request (Type 8) and Echo Reply (Type 0) directly over IP. (Tools like `tcping` or `hping3` can "ping" with TCP, but standard ping is ICMP.)

### Q3. What fields are in the ICMP header?
Type (8 bits), Code (8 bits), Checksum (16 bits) over the ICMP message, and a 4-byte rest-of-header whose meaning depends on the type (e.g. Identifier + Sequence for echo, next-hop MTU for Fragmentation Needed). Then data.

### Q4. Name common ICMP types.
0 Echo Reply, 3 Destination Unreachable, 5 Redirect, 8 Echo Request, 11 Time Exceeded, 12 Parameter Problem. Type 3 codes: 0 net, 1 host, 2 protocol, 3 port unreachable, 4 fragmentation needed and DF set, 13 administratively prohibited.

### Q5. What is the difference between ICMP error and query messages?
Error messages (3, 5, 11, 12) report problems with a packet and include the original IP header + 8 bytes. Query messages (8/0 echo, 13/14 timestamp) are request/reply pairs for diagnostics.

## Intermediate

### Q6. How does traceroute work?
It sends probes with TTL = 1, 2, 3 ... Each router that decrements TTL to 0 discards the probe and returns ICMP Time Exceeded (Type 11 Code 0), revealing its address and RTT. The process stops when the destination responds — Echo Reply for Windows `tracert` (ICMP probes), or Port Unreachable (Type 3 Code 3) for Linux `traceroute` (UDP probes to ports 33434+).

### Q7. Why does traceroute sometimes show `* * *`?
The hop didn't answer within the timeout: the router doesn't send/rate-limits ICMP Time Exceeded, a firewall blocks the probes or replies, or return traffic is asymmetric. If later hops respond, the path is fine. Try `traceroute -T -p 443` or `-I`.

### Q8. When are ICMP errors NOT generated?
In response to another ICMP error message, to packets sent to broadcast/multicast addresses, to non-first fragments, or to packets whose source address is not a unique host (e.g. 0.0.0.0, loopback). This prevents error storms and amplification.

### Q9. What is the role of ICMP in Path MTU Discovery?
Sender sets DF; a router whose next link MTU is smaller drops the packet and returns Type 3 Code 4 with the next-hop MTU (ICMPv6: Type 2 Packet Too Big). The sender lowers its packet size. Blocking these messages creates PMTU black holes where large packets silently disappear.

### Q10. What is ICMPv6 NDP?
Neighbor Discovery Protocol (RFC 4861) uses ICMPv6 types 133–137: Router Solicitation/Advertisement (router and prefix discovery, SLAAC), Neighbor Solicitation/Advertisement (address resolution replacing ARP, duplicate address detection), and Redirect. IPv6 cannot function if these are blocked.

## Advanced

### Q11. Explain the Smurf attack and its mitigation.
The attacker sends ICMP Echo Requests to a network's directed broadcast address (e.g. 10.1.1.255) with the source IP spoofed as the victim's. Every host on that subnet replies to the victim, amplifying traffic. Mitigation: disable directed broadcasts on routers (`no ip directed-broadcast`, default per RFC 2644), hosts ignoring broadcast echo, and ingress filtering (BCP 38) to stop spoofing.

### Q12. What was the Ping of Death?
An IP packet larger than the 65,535-byte maximum created by sending malformed fragments whose offset + length exceeds the limit. On reassembly, old OSes overflowed a buffer and crashed. Modern stacks validate fragment sizes. A similar IPv6 issue (CVE-2020-16898 "Bad Neighbor" in Windows NDP) shows ICMP parsing bugs still matter.

### Q13. You can ping a server but cannot SSH to it. What does that tell you?
Layer 3 reachability and routing are fine (ICMP works). The problem is at Layer 4/7: SSH service down, listening on a different port, host firewall/security group blocking TCP 22, or TCP wrappers/fail2ban. Test with `Test-NetConnection host -Port 22` or `nc -vz host 22`, and check `ss -tlnp` on the server.

### Q14. Should you block ICMP at the firewall? Justify.
Not entirely. Allow essential types: Type 3 (especially Code 4 for PMTUD), Type 11 (traceroute), Type 0/8 with rate limiting if diagnostics are required; for IPv6 follow RFC 4890 (allow Packet Too Big, NDP on-link, etc.). Block or rate-limit inbound echo from the Internet to reduce reconnaissance, block redirects (Type 5), and timestamp (13/14).

### Q15. How could an attacker use ICMP to exfiltrate data and how would you detect it?
ICMP tunneling (e.g. `ptunnel`, `icmpsh`) hides data in Echo Request/Reply payloads, which many firewalls allow. Detection: unusual payload sizes (default ping is 32 B on Windows, 56 B on Linux), high volume of echo traffic to one external IP, high-entropy payloads, mismatched request/reply data. Mitigate by limiting ICMP to necessary hosts and payload size inspection in IDS (Snort/Suricata rules).
