# IPv4 Fragmentation — Interview Questions & Answers

## Basic

### Q1. What is IP fragmentation and why is it needed?
Splitting an IP datagram into smaller packets so each fits the MTU of the next link. Links have different MTUs (Ethernet 1500, PPPoE 1492, tunnels less), so a datagram created on one network may be too large for another along the path.

### Q2. Which IPv4 header fields are used for fragmentation?
Identification (16 bits, same in all fragments), Flags (reserved, DF, MF), Fragment Offset (13 bits, in 8-byte units), Total Length (length of each fragment) and Header Checksum (recomputed for each fragment).

### Q3. What do the DF and MF flags mean?
DF (Don't Fragment) = 1 tells routers not to fragment; if the packet is too big, they drop it and send ICMP Type 3 Code 4. MF (More Fragments) = 1 means more fragments follow; it is 0 only on the last fragment (or on an unfragmented datagram).

### Q4. Where is a fragmented datagram reassembled?
Only at the final destination. Routers never reassemble, because fragments can take different paths and reassembly at each hop would cost memory and delay.

### Q5. Why is fragment offset measured in 8-byte units?
The offset field has only 13 bits, but the datagram can be up to 65,535 bytes (16 bits). Counting in 8-byte units lets 13 bits cover 8191 × 8 = 65,528 bytes. Consequently, every fragment except the last must carry a data length that is a multiple of 8.

## Intermediate

### Q6. Fragment a 4000-byte datagram (20-byte header) for an MTU of 1500.
Data = 3980. Max data per fragment = 1500 − 20 = 1480 (multiple of 8). 3980 = 1480 + 1480 + 1020.
- Frag 1: Total Length 1500, offset 0, MF 1.
- Frag 2: Total Length 1500, offset 1480/8 = 185, MF 1.
- Frag 3: Total Length 1040, offset 2960/8 = 370, MF 0.
All share the same Identification. Total bytes sent = 4040.

### Q7. How does fragmentation differ between IPv4 and IPv6?
IPv4: source and any router may fragment (if DF = 0), fields in the base header, 16-bit ID. IPv6: only the source fragments, using a Fragment extension header with a 32-bit ID; routers drop oversized packets and send ICMPv6 Packet Too Big. IPv6 also guarantees a minimum MTU of 1280. Reassembly is at the destination in both.

### Q8. What is Path MTU Discovery?
The source sends packets with DF = 1. When a router cannot forward a packet because the next link's MTU is smaller, it drops it and returns ICMP Type 3 Code 4 containing the next-hop MTU. The source lowers its packet size for that destination. This finds the smallest MTU on the path and avoids fragmentation (RFC 1191 for IPv4, RFC 8201 for IPv6).

### Q9. What is MSS clamping?
A router rewrites the TCP MSS option in SYN packets to a value that fits the link, e.g. 1452 on PPPoE (1492 − 20 IP − 20 TCP). Both ends then send segments small enough that no fragmentation or PMTUD is needed. It only helps TCP.

### Q10. Why is fragmentation considered harmful for performance?
Losing any single fragment discards the whole datagram, so loss is amplified and the full datagram must be retransmitted; each extra fragment adds a 20-byte header and per-packet processing; routers often fragment in the slow path; firewalls, NAT and load balancers cannot see ports in non-first fragments; receivers must hold reassembly buffers.

## Advanced

### Q11. Fragment 2 from Q6 (1500 bytes, offset 185, MF 1) reaches a link with MTU 576. Give the new fragments.
Max data = 576 − 20 = 556 → round down to 552 (69 units). 1480 = 552 + 552 + 376.
- 2a: Total Length 572, offset 185, MF 1.
- 2b: Total Length 572, offset 185 + 69 = 254, MF 1.
- 2c: Total Length 396, offset 254 + 69 = 323, MF 1 (keeps MF 1 because the original fragment 2 was not the last).
Check: 323 × 8 + 376 = 2960 = 370 × 8, where fragment 3 starts.

### Q12. Users can open a website's homepage but large file downloads and some HTTPS sessions hang. What is likely wrong?
A PMTUD black hole. The path has a smaller MTU (PPPoE, VPN, tunnel). The server sends full-size packets with DF = 1; the router returns ICMP Type 3 Code 4 but a firewall drops it, so the server never learns to shrink packets. Small packets succeed, large ones disappear. Verify with `ping -f -l 1472 host` (Windows) or `ping -M do -s 1472 host` (Linux) and decrease the size until it passes. Fix: allow ICMP Type 3 Code 4, clamp TCP MSS, or lower the interface MTU.

### Q13. A UDP application sends 8000-byte datagrams on Ethernet. How many fragments, and what is the delivery probability with 1% independent packet loss?
Data = 8000 − 20 (IP) = 7980 bytes, including the 8-byte UDP header. 1480 per fragment: 7980 / 1480 = 5.39 → 6 fragments (5 × 1480 = 7400, last 580). The datagram arrives only if all 6 arrive: 0.99^6 ≈ 0.941, so about 5.9% of datagrams are lost compared with 1% for unfragmented packets. UDP does not retransmit, so the application sees that loss directly.

### Q14. Explain the teardrop and tiny fragment attacks.
Teardrop: fragments with overlapping or inconsistent offsets made old reassembly code compute negative lengths and crash the host. Tiny fragment: the attacker makes the first fragment so small that the TCP header (ports, flags) spills into the second fragment, so a filter that inspects only the first fragment cannot match the rule and lets it through. Mitigations: modern stacks discard overlapping fragments, and RFC 1858 filtering drops TCP fragments with offset 1 and enforces a minimum first-fragment size.

### Q15. How does the destination know the original datagram's total size and when it is complete?
It groups fragments by (source, destination, protocol, Identification). When the fragment with MF = 0 arrives, total payload = its offset × 8 + its data length (e.g. 370 × 8 + 1020 = 3980). The datagram is complete when every byte from 0 to that length is covered with no gaps. If the reassembly timer expires first, all buffered fragments are dropped and ICMP Time Exceeded (Type 11 Code 1) may be sent to the source.
