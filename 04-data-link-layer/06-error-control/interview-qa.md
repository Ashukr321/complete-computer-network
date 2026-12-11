# Error Control — Interview Questions & Answers

## Basic

### Q1. What is error control?
Mechanisms to make sure data arrives correctly despite noise: detecting corrupted or lost data and either correcting it (FEC) or getting it retransmitted (ARQ). Done at the data link layer (per hop) and transport layer (end to end).

### Q2. Single-bit vs burst error?
Single-bit: exactly one bit flipped. Burst: two or more bits corrupted within a span; burst length counts from the first to the last corrupted bit. Burst errors are far more common, especially at high data rates where a noise spike spans many bits.

### Q3. How does parity checking work and what are its limits?
A parity bit makes the count of 1s even (even parity) or odd. It detects any odd number of bit errors but misses all even-numbered errors (e.g. two flipped bits). 2D parity improves detection and can locate and correct single-bit errors.

### Q4. What is a checksum and where is it used?
Data is split into 16-bit words, added with one's complement arithmetic (carry wraps around), and the complement of the sum is sent. The receiver adds everything including the checksum; all 1s means no detected error. Used in IPv4 header, TCP, UDP and ICMP (RFC 1071).

### Q5. Error control vs flow control?
Error control ensures correctness (detect, correct, retransmit). Flow control ensures the sender doesn't overrun the receiver's buffers (stop-and-wait, sliding window, TCP receive window). Sliding window ARQ protocols implement both together.

## Intermediate

### Q6. Explain how CRC works.
Data bits are treated as a polynomial. Sender appends r zeros (r = degree of the generator), divides by the generator using modulo-2 (XOR) division, and appends the r-bit remainder. Receiver divides the whole codeword by the same generator; remainder 0 means accept. Example: data 100100, generator 1101 → remainder 001 → send 100100001.

### Q7. What errors can CRC detect?
All single-bit errors; all double-bit errors if the generator is well chosen; all odd numbers of errors if the generator contains factor (x + 1); all burst errors of length ≤ r; bursts of length r + 1 with probability 1 − (1/2)^(r−1); longer bursts with probability 1 − (1/2)^r. CRC-32 is used in Ethernet.

### Q8. How many parity bits does a Hamming code need for 7 data bits?
Smallest r with 2^r ≥ m + r + 1: r = 4 gives 16 ≥ 7 + 4 + 1 = 12. So Hamming(11,7) with parity bits at positions 1, 2, 4, 8.

### Q9. Compare Stop-and-Wait, Go-Back-N and Selective Repeat.
| | Stop-and-Wait | Go-Back-N | Selective Repeat |
|---|---|---|---|
| Sender window | 1 | 2^m − 1 | 2^(m−1) |
| Receiver window | 1 | 1 | 2^(m−1) |
| Retransmits | The frame | Lost frame + all after | Only lost frame |
| ACK | Individual | Cumulative | Individual/NAK |
| Complexity | Lowest | Medium | Highest |

### Q10. When would you choose FEC over ARQ?
When retransmission is expensive or impossible: high-latency links (satellite, deep space), one-way or broadcast/multicast channels, real-time media (VoIP, live video) where a late packet is useless, and storage (CDs, QR codes, RAID). ARQ is better on low-error links with a cheap return path.

## Advanced

### Q11. Why is Selective Repeat's window limited to 2^(m−1)?
If the window were larger, after all ACKs are lost the sender retransmits old frames whose sequence numbers overlap with the receiver's new expected window, so the receiver would wrongly accept duplicates as new data. With window ≤ 2^(m−1), the old and new windows never overlap. Go-Back-N can use 2^m − 1 because its receiver window is 1.

### Q12. Compute the efficiency of Stop-and-Wait on a 1 Gbps link with 10 ms one-way delay and 1500-byte frames.
Ttrans = 12,000 bits / 10^9 = 12 µs. a = Tprop / Ttrans = 10 ms / 12 µs ≈ 833. U = 1 / (1 + 2a) ≈ 1 / 1667 ≈ 0.06%. The link is almost always idle — this is why sliding windows (and TCP window scaling) are needed on high bandwidth-delay-product links.

### Q13. A link shows many CRC errors and TCP retransmissions. How do you troubleshoot?
CRC errors indicate physical-layer corruption: check cables (length > 100 m, damaged), connectors, SFP/optics power levels, EMI, and duplex mismatch (`show interfaces`, `ethtool -S`, `netstat -s` for TCP retransmits). Replace components, fix auto-negotiation. On wireless, check interference, signal strength (SNR) and channel congestion.

### Q14. Why does Ethernet only detect errors while Wi-Fi also retransmits and uses FEC?
Wired Ethernet has very low bit error rates, so dropping rare bad frames and letting TCP recover is cheaper. Wireless links have high error rates from fading and interference; relying only on TCP would cause slow end-to-end recovery and congestion-window reductions. So 802.11 uses LDPC/convolutional FEC plus link-layer ACK and retransmission (and 4G/5G use HARQ).

### Q15. The Internet checksum is weak — why is it still used, and what compensates?
It is cheap to compute in software and can be updated incrementally when routers change TTL (RFC 1624). Its weaknesses (misses reordered 16-bit words, some compensating errors) are compensated by the strong CRC-32 at the link layer, and by cryptographic MACs in TLS/IPsec that detect any modification. IPv6 removed the header checksum entirely for speed.
