# IPv4 Fragmentation

> Network Layer (OSI Layer 3) · Topic 17

## Definition

**IPv4 fragmentation** is the process of splitting one IP datagram into several smaller datagrams (**fragments**) so that each fits within the **MTU (Maximum Transmission Unit)** of the next link. Each fragment is a complete IP packet with its own header; the original datagram is rebuilt (**reassembled**) only at the **final destination**. It is defined in RFC 791.

MTU is the largest IP packet (header + data) a link can carry: Ethernet 1500 bytes, PPPoE 1492, Ethernet jumbo frames 9000, IPv4 minimum 68 (every host must accept 576-byte datagrams). IPv6 minimum link MTU is 1280.

## How it works

1. A router (or the source) has a datagram whose **Total Length** exceeds the outgoing link's MTU.
2. It checks the **DF (Don't Fragment)** flag:
   - DF = 1 → drop the packet and send **ICMP Type 3 Code 4 "Fragmentation Needed and DF set"** back to the source, including the next-hop MTU.
   - DF = 0 → fragment.
3. Maximum data per fragment = `MTU − IP header length`, **rounded down to a multiple of 8** (because the offset is counted in 8-byte units). The last fragment may be any size.
4. Each fragment gets a copy of the header with:
   - the **same Identification** value as the original,
   - **Fragment Offset** = position of its data in the original payload ÷ 8,
   - **MF = 1** on all but the last fragment (the last keeps the original MF value),
   - its own **Total Length**,
   - a **recomputed header checksum**.
5. Fragments travel independently and may take different paths, arrive out of order, or be fragmented again by later routers.
6. The **destination** buffers fragments keyed by (source IP, destination IP, protocol, Identification), orders them by offset, and reassembles once it has the fragment with MF = 0 and no gaps. If any fragment is missing when the reassembly timer expires (commonly 30–60 s), the whole datagram is discarded and an ICMP Time Exceeded (Type 11 Code 1, fragment reassembly time exceeded) may be sent.

## Key concepts / types

### Header fields involved

| Field | Size | Role in fragmentation |
|-------|------|-----------------------|
| Total Length | 16 bits | Length of **this fragment** (header + data), max 65,535 |
| Identification | 16 bits | Same value in all fragments of one datagram; groups them for reassembly |
| Flags | 3 bits | bit 0 reserved (must be 0), bit 1 **DF**, bit 2 **MF** |
| Fragment Offset | 13 bits | Position of this fragment's data in the original payload, in **8-byte units** (max 8191 × 8 = 65,528 bytes) |
| Header Checksum | 16 bits | Recomputed for every fragment (and at every hop anyway, since TTL changes) |
| IHL | 4 bits | Header length; options marked "copy" are copied into all fragments, others only into the first |

Only the **first fragment** (offset 0) contains the transport header (TCP/UDP ports). Later fragments carry only payload bytes.

### Who fragments and who reassembles

| | IPv4 | IPv6 |
|--|------|------|
| Who may fragment | Source **and any router** (if DF = 0) | **Only the source** (Fragment extension header) |
| Router behaviour if too big | Fragment, or drop + ICMP Type 3 Code 4 if DF = 1 | Always drop + ICMPv6 Packet Too Big (Type 2) |
| Reassembly | Only at destination | Only at destination |
| Fields | In base header (ID 16-bit) | In Fragment header (ID 32-bit) |

Routers never reassemble because fragments may take different paths and reassembly would cost memory and CPU at every hop.

### Worked example 1: 4000-byte datagram over MTU 1500

Original: Total Length 4000, header 20 → **data = 3980 bytes**, ID = 777, DF = 0, MF = 0.

- Max data per fragment = 1500 − 20 = **1480** (1480 / 8 = 185, already a multiple of 8).
- Number of fragments = ceil(3980 / 1480) = ceil(2.69) = **3**.
- 3980 = 1480 + 1480 + 1020.

| Fragment | Data bytes | Byte range | Total Length | Offset (÷8) | MF | ID |
|----------|-----------|------------|--------------|-------------|----|----|
| 1 | 1480 | 0 – 1479 | 1500 | 0 | 1 | 777 |
| 2 | 1480 | 1480 – 2959 | 1500 | 1480/8 = **185** | 1 | 777 |
| 3 | 1020 | 2960 – 3979 | 1040 | 2960/8 = **370** | 0 | 777 |

Check: 1480 + 1480 + 1020 = 3980 data bytes. Bytes on the wire = 1500 + 1500 + 1040 = **4040**, i.e. 40 extra bytes for the two additional headers.

### Worked example 2: re-fragmentation of fragment 2 over MTU 576

Fragment 2 above (Total Length 1500, data 1480, offset 185, MF = 1) reaches a link with MTU 576.

- Max data = 576 − 20 = 556 → round down to a multiple of 8 = **552** (69 units).
- 1480 = 552 + 552 + 376 → 3 pieces.
- Offsets are relative to the **original** datagram, so they start at 185, not 0.

| Piece | Data bytes | Total Length | Offset | MF |
|-------|-----------|--------------|--------|----|
| 2a | 552 | 572 | 185 | 1 |
| 2b | 552 | 572 | 185 + 69 = **254** | 1 |
| 2c | 376 | 396 | 254 + 69 = **323** | **1** |

The last piece keeps MF = 1 because fragment 2 itself was not the end of the original datagram. Check: 323 × 8 + 376 = 2584 + 376 = 2960 = 370 × 8, so it ends exactly where fragment 3 begins.

How the destination knows the full size: when the fragment with MF = 0 arrives, total data = offset × 8 + its data length = 370 × 8 + 1020 = 3980.

### DF bit and Path MTU Discovery (PMTUD)

**PMTUD** (RFC 1191 for IPv4, RFC 8201 for IPv6) avoids fragmentation entirely:

1. The source sends packets with **DF = 1**, sized to its local MTU.
2. A router with a smaller next-hop MTU drops the packet and returns **ICMP Type 3 Code 4** with the next-hop MTU.
3. The source lowers its path MTU estimate for that destination and resends smaller packets (TCP reduces its segment size).
4. The source periodically probes upwards again (e.g. after 10 minutes) in case the path changed.

**PMTUD black hole**: a firewall blocks all ICMP, so the "Fragmentation Needed" message never reaches the source. Small packets (TCP handshake, small requests) work, but large packets vanish silently: classic symptom is "the connection opens, small pages load, but large downloads or HTTPS/TLS handshakes hang". Fixes: permit ICMP Type 3 Code 4 (and ICMPv6 Type 2), MSS clamping, or **PLPMTUD** (RFC 4821, probes with TCP data instead of relying on ICMP).

### MSS clamping

TCP **MSS** (Maximum Segment Size) = MTU − 20 (IP) − 20 (TCP) = 1460 for Ethernet. On a PPPoE link (MTU 1492) or a tunnel, a router rewrites the MSS option in TCP SYN packets to a lower value, e.g. **1492 − 40 = 1452**; for a GRE tunnel with MTU 1476, MSS 1436. Both endpoints then send segments that fit, so no fragmentation and no dependence on ICMP. Cisco: `ip tcp adjust-mss 1452`; Linux: `iptables ... -j TCPMSS --clamp-mss-to-pmtu`. Works only for TCP, not UDP.

### Security issues

| Attack | Idea | Mitigation |
|--------|------|------------|
| **Teardrop** | Overlapping fragments with bad offsets crash old reassembly code (Windows 95/NT, Linux 2.0 era) | Patched stacks, discard malformed overlaps |
| **Overlapping fragments** | Later fragment overwrites bytes of earlier one; IDS and host reassemble differently, so the IDS is evaded | Drop overlapping fragments (mandatory in IPv6, RFC 5722), normalising firewalls |
| **Tiny fragment** | First fragment so small that TCP flags/ports land in the second fragment, bypassing port-based filters | RFC 1858: drop TCP fragments with offset = 1; require minimum first-fragment size |
| **Ping of Death** | Fragments whose offset + length exceed 65,535, overflowing the reassembly buffer | Bounds checks during reassembly |
| **Fragment flood** | Send many incomplete fragment sets to exhaust reassembly memory (DoS) | Reassembly memory limits and timeouts |

### Performance cost

- **Extra overhead**: one extra IP header (20 bytes) per additional fragment, and more packets per second for routers.
- **Loss amplification**: losing any one fragment loses the entire datagram; the transport layer retransmits all of it. With 3 fragments and 1% loss each, the datagram survives with probability 0.99^3 ≈ 97.0%.
- **Router CPU**: fragmentation is often done in the slow path (software), not in hardware.
- **Middleboxes**: firewalls, NAT and load balancers need port numbers, which exist only in the first fragment; they must reassemble or track state, or they drop fragments.
- **Reassembly buffers** at the receiver; ID wrap-around (only 65,536 IDs) at high data rates can mix fragments from different datagrams (RFC 4963).

## Real-world example

A home user on PPPoE DSL (MTU 1492) can open a website's homepage but large downloads stall. The server sends 1500-byte packets with DF = 1; the ISP's router sends ICMP "Fragmentation Needed, MTU 1492", but the server's firewall drops all ICMP, creating a PMTUD black hole. The ISP fixes it on the customer router with MSS clamping to 1452, so TCP never sends segments too big for the link. VPN tunnels (IPsec, GRE, WireGuard with MTU around 1420) hit the same issue, which is why VPN clients lower the interface MTU.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Lets IP run over links with different MTUs | Losing one fragment loses the whole datagram |
| Transparent to upper layers | Extra headers and per-packet processing |
| Needed for large UDP datagrams (e.g. DNS with EDNS0, older NFS) | Breaks middleboxes that need port numbers |
| | Security attacks (teardrop, overlap, tiny fragment) |
| | Reassembly memory and DoS risk at the destination |

## Key points to remember

- Data per fragment must be a **multiple of 8** (except the last); offset is in **8-byte units**.
- Same **Identification** in all fragments; **MF = 1** except the last; **offset relative to the original datagram**.
- 4000-byte datagram over MTU 1500 → 3 fragments: 1500/1500/1040 bytes, offsets 0/185/370, MF 1/1/0.
- IPv4: source **or router** fragments; IPv6: **only the source**. Reassembly: **only the destination**.
- DF = 1 + too big → drop + **ICMP Type 3 Code 4** → basis of **PMTUD**; blocking it causes **black holes**.
- MSS = MTU − 40; clamp MSS on PPPoE (1452) and tunnels.
- Fragmentation is avoided in modern networks: TCP uses PMTUD/MSS, and IPv6 removes router fragmentation.

Related: [IPv4 vs IPv6](../02-ipv4-vs-ipv6/notes.md) · [ICMP](../09-icmp/notes.md) · [Tunneling](../15-tunneling/notes.md) · [TCP vs UDP](../../06-transport-layer/03-tcp-vs-udp/notes.md) · [Network Attacks](../../10-network-security/08-network-attacks-active-vs-passive/notes.md)

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
