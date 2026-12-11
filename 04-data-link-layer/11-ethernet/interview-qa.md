# Ethernet (IEEE 802.3) — Interview Questions & Answers

## Basic

### Q1. What is Ethernet and which layers does it cover?
Ethernet (IEEE 802.3) is the dominant wired LAN technology. It specifies the physical layer (media, connectors, encoding, speeds from 10 Mbps to 800 Gbps) and the MAC sublayer of the data link layer (frame format, 48-bit MAC addressing, CSMA/CD in half-duplex). It gives connectionless, best-effort delivery with error detection (CRC-32) but no retransmission.

### Q2. Describe the Ethernet frame format.
Preamble 7 B + SFD 1 B (physical-layer sync), Destination MAC 6 B, Source MAC 6 B, Type/Length 2 B, Data 46–1500 B (padded if shorter), FCS 4 B (CRC-32). Frame size is 64–1518 B excluding preamble/SFD, or up to 1522 B with an 802.1Q tag.

### Q3. Why is the destination address placed before the source address?
So a receiving NIC can decide early whether the frame is for it, and so a cut-through switch can look up the output port after reading only the first 6 bytes and start forwarding before the rest of the frame arrives.

### Q4. What are the preamble and SFD for?
The preamble (7 bytes of 10101010) gives the receiver an alternating pattern to lock its clock. The SFD (10101011) ends with two 1s, marking where the frame begins. They belong to the physical layer and are not counted in the 64-byte minimum.

### Q5. Hub vs switch?
A hub is a layer-1 repeater: it copies bits to all ports, forming one half-duplex collision domain that needs CSMA/CD, with bandwidth shared. A switch is a layer-2 device that learns MAC addresses and forwards each frame only to the right port, giving each port its own collision domain, full-duplex operation and dedicated bandwidth.

## Intermediate

### Q6. How do you tell an Ethernet II frame from an IEEE 802.3 frame?
Read the 2-byte field after the source MAC. If it is ≥ 1536 (0x0600) it is an EtherType (Ethernet II), e.g. 0x0800 IPv4, 0x86DD IPv6, 0x0806 ARP. If it is ≤ 1500 it is a length, and the payload begins with an 802.2 LLC header (802.3 frame, used e.g. by STP BPDUs). Values 1501–1535 are undefined.

### Q7. Why is the minimum Ethernet frame 64 bytes?
For CSMA/CD to work, the sender must still be transmitting when a collision from the farthest station returns: Tt ≥ 2Tp. At 10 Mbps the maximum network round-trip budget is 51.2 µs = 512 bits = 64 bytes. Shorter payloads are padded to 46 bytes. The value is kept in full-duplex Ethernet for compatibility.

### Q8. Why doesn't switched full-duplex Ethernet need CSMA/CD?
Each link connects exactly two devices with separate transmit and receive paths (separate pairs or fibres, or echo cancellation in 1000BASE-T), and the switch buffers frames for each port. There is no shared medium, so collisions cannot occur and carrier sense is pointless. CSMA/CD is disabled, and 10 Gbps and faster Ethernet does not support half duplex at all.

### Q9. Explain the naming convention, e.g. 1000BASE-T or 10GBASE-LR.
The number is the speed (Mbps, or G for Gbps); BASE means baseband signalling; the suffix gives medium or coding: T = twisted pair, F = fibre, X = block coding (4B/5B, 8B/10B), S/L/E = short/long/extended reach (850/1310/1550 nm), R = 64b/66b coding. Old coax names used a number for segment length in hundreds of metres (10BASE5 = 500 m, 10BASE2 = 185 m).

### Q10. What is Manchester encoding and why was it replaced?
Each bit has a mid-bit transition (IEEE 802.3: 0 = high to low, 1 = low to high), making the signal self-clocking and DC-balanced. But it needs a baud rate twice the bit rate (10 Mbps → 20 Mbaud), which is too inefficient at higher speeds, so Fast Ethernet uses 4B/5B + MLT-3 (125 Mbaud for 100 Mbps), Gigabit uses PAM-5 or 8B/10B, and 10G uses 64b/66b.

## Advanced

### Q11. Compute the efficiency and maximum frame rate of Ethernet for minimum and maximum frames at 1 Gbps.
Wire overhead per frame = 18 B (header + FCS) + 8 B (preamble/SFD) + 12 B (IFG) = 38 B. Max frame: 1500 / 1538 = 97.5%, frame rate = 10^9 / (1538 × 8) ≈ 81,274 frames/s. Min frame: 64 + 20 = 84 B on the wire, 46 / 84 = 54.8%, frame rate = 10^9 / 672 ≈ 1,488,095 frames/s (1.488 Mpps).

### Q12. An IP packet with a 10-byte payload is sent over Ethernet using TCP. How many pad bytes are added?
IP header 20 + TCP header 20 + 10 data = 50 B, which is ≥ 46, so no padding. If it were a UDP datagram with 10 B data: 20 + 8 + 10 = 38 B, so 46 − 38 = 8 bytes of pad. An ARP message (28 B) gets 18 B of pad.

### Q13. A server link shows thousands of late collisions and CRC errors, and transfers are slow. What happened?
Classic duplex mismatch. One end is hard-coded (e.g. 100 Mbps full duplex), the other autonegotiates; parallel detection learns the speed but defaults to half duplex. The full-duplex side transmits whenever it wants, the half-duplex side sees this as collisions, often after 64 bytes (late collisions), and frames get truncated (CRC errors). Fix: set both ends to autonegotiate, or hard-code both identically. Check with `show interfaces` or `ethtool`.

### Q14. After enabling 9000-byte jumbo frames on servers, large file copies hang while ping works. Why?
Small pings fit the 1500 B MTU, but full-size 9000 B frames are dropped by a switch or router on the path that still has MTU 1500 (oversize frames are silently discarded as giants at layer 2). If ICMP "fragmentation needed" messages are also blocked, Path MTU Discovery fails (a black hole). Test with `ping -M do -s 8972` (Linux) or `ping -f -l 8972` (Windows); 8972 = 9000 − 20 IP − 8 ICMP. Fix by enabling jumbo on every device in the path or returning to 1500.

### Q15. How does an 802.1Q tag affect the frame, and what problems can it cause?
4 bytes (TPID 0x8100 + TCI with 3-bit PCP, 1-bit DEI, 12-bit VID) are inserted after the source MAC, so the maximum frame becomes 1522 B and the FCS is recomputed. Problems: older devices that only accept 1518 B drop tagged full-size frames as giants; native VLAN mismatches on trunks leak traffic between VLANs; with Q-in-Q (two tags, 1526 B) or MPLS, links must support "baby giant" frame sizes, otherwise large packets fail while small ones pass.
