# Checksum — Interview Questions & Answers

## Basic

### Q1. What is a checksum?
A small value computed from data and sent with it so the receiver can detect accidental corruption. The receiver recomputes it; a mismatch means the data is corrupted and is discarded. It detects errors but does not correct them.

### Q2. How is the Internet checksum calculated?
Set the checksum field to 0, divide the data into 16-bit words, add them using ones' complement arithmetic (wrap any carry from the top bit back into the lowest bit), then invert all bits of the sum. The result is the checksum (RFC 1071).

### Q3. How does the receiver verify the checksum?
It adds all 16-bit words including the received checksum using ones' complement addition. If the result is 0xFFFF (all ones), the data is accepted; otherwise an error is detected.

### Q4. Which protocols use the Internet checksum?
IPv4 (header only), TCP (pseudo-header + header + data), UDP (same, optional over IPv4), and ICMP. IPv6 has no header checksum.

### Q5. What is the size of the TCP/UDP/IP checksum field?
16 bits (2 bytes) in all of them.

## Intermediate

### Q6. Why does IPv4 checksum only the header, and why must routers recompute it?
Covering only the header keeps per-hop processing fast; the payload is protected by transport-layer checksums. Because routers decrement TTL (and may change other fields like DSCP or fragment info), the header changes at every hop, so the checksum must be updated - typically incrementally (RFC 1624).

### Q7. Why did IPv6 remove the header checksum?
To speed up forwarding (no recomputation per hop). Link layers already use strong CRCs, and transport protocols include the IPv6 addresses via the pseudo-header. To compensate, the UDP checksum is mandatory in IPv6.

### Q8. What is the pseudo-header and why is it used?
A conceptual header (source IP, destination IP, zero, protocol, TCP/UDP length) included in the TCP/UDP checksum calculation but not transmitted. It ensures that a segment that arrives at the wrong host or for the wrong protocol (e.g. corrupted IP addresses) fails the checksum.

### Q9. Compare checksum, CRC and parity.
| | Parity | Checksum | CRC |
|---|---|---|---|
| Method | XOR | Ones' complement sum | Polynomial division |
| Strength | Detects odd-bit errors only | Moderate | Strong, catches burst errors |
| Used in | Serial/memory | IPv4/TCP/UDP | Ethernet, Wi-Fi, storage |

### Q10. Checksum vs cryptographic hash?
A checksum detects accidental errors and is trivial to recompute, so an attacker can modify data and fix the checksum. A cryptographic hash (SHA-256) is collision-resistant; combined with a key (HMAC) or signature it protects against deliberate tampering. Hashes are much more expensive to compute.

## Advanced

### Q11. Compute the Internet checksum of the two words 0x4500 and 0xFFFF.
0x4500 + 0xFFFF = 0x144FF -> wrap carry -> 0x44FF + 1 = 0x4500. Checksum = NOT 0x4500 = **0xBAFF**. Check: 0x4500 + 0xFFFF + 0xBAFF -> 0x4500 (after wrap) + 0xBAFF = 0xFFFF. Correct.

### Q12. Give examples of errors the Internet checksum cannot detect.
- Swapping two 16-bit words (addition is commutative).
- Two errors that cancel: one word increased by 1 and another decreased by 1 in the same bit position.
- Inserting or removing words of all zeros (0x0000 adds nothing; also 0x0000 vs 0xFFFF are equivalent in ones' complement).
Roughly 1 in 65,536 random corruptions pass, which is why Ethernet adds CRC-32 and TLS adds cryptographic integrity.

### Q13. In Wireshark, outgoing packets show "TCP checksum incorrect" but the connection works fine. Why?
**Checksum offloading**: the OS hands packets to the NIC with an empty or partial checksum and the NIC hardware computes it after Wireshark captured the packet. Incoming packets show correct checksums. Disable checksum validation in Wireshark or turn off offloading (`ethtool -K eth0 tx off`) to confirm.

### Q14. A NAT device changes the source IP and port. Which checksums must it update?
The **IPv4 header checksum** (IP address changed) and the **TCP or UDP checksum** (the pseudo-header includes the IP address and the header includes the port). NAT devices use the incremental update formula `HC' = ~(~HC + ~m + m')` (RFC 1624) instead of recomputing over the whole payload. A UDP checksum of 0 over IPv4 stays 0.

### Q15. Why is the Internet checksum still used if CRC is stronger?
It is cheap to compute in software on general-purpose CPUs (simple additions, can be done 32/64 bits at a time, byte-order independent), supports incremental updates when routers or NAT change fields, and the link layer already provides a CRC per hop. The checksum adds an end-to-end sanity check that catches errors introduced inside routers/hosts (memory, buses) that link CRCs do not see.
