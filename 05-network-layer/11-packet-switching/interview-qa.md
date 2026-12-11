# Packet Switching — Interview Questions & Answers

## Basic

### Q1. What is packet switching?
A data transfer method where a message is divided into packets with headers; each packet is stored and forwarded hop by hop over shared links without reserving a dedicated path. The Internet is a packet-switched network.

### Q2. Difference between circuit switching and packet switching?
| Circuit | Packet |
|---------|--------|
| Dedicated path reserved before transfer | No reservation, links shared |
| Constant delay, guaranteed bandwidth | Variable delay, best effort |
| Idle capacity wasted | Efficient statistical multiplexing |
| PSTN | Internet |

### Q3. What is store-and-forward?
A switch must receive the entire packet, check it (e.g. CRC), then transmit it on the outgoing link. It adds one transmission delay (L/R) per hop but allows error checking and buffering.

### Q4. What are the two types of packet switching?
- **Datagram (connectionless)**: each packet routed independently, full addresses in each packet (IP).
- **Virtual circuit (connection-oriented)**: path set up first, packets carry a VC identifier and follow the same path (ATM, Frame Relay, X.25).

### Q5. What is message switching?
The whole message is sent as one unit and stored completely at each intermediate node before forwarding (telegraph networks). It needs large buffers and has high delay; packet switching improved on it by splitting messages and pipelining.

## Intermediate

### Q6. Explain the three phases of a virtual circuit.
1. **Setup**: signalling establishes the path; each switch creates a table entry mapping (in port, in VCI) to (out port, out VCI) and may reserve resources.
2. **Data transfer**: packets carry the VCI; each switch looks it up, swaps it, forwards.
3. **Teardown**: release message frees the entries and resources.

### Q7. Why does a VCI have only local significance?
Each switch picks VCIs per link independently, so the same number can be reused on other links. Switches swap labels hop by hop. This avoids global coordination and keeps identifiers short (same idea as MPLS labels).

### Q8. Describe the ATM cell.
53 bytes: 5-byte header + 48-byte payload. Header fields: GFC (UNI only), VPI, VCI, PT (payload type), CLP (cell loss priority), HEC (header error check). Fixed size enables fast hardware switching and low jitter for voice. AAL layers (AAL1, AAL2, AAL5) adapt higher-layer data into cells.

### Q9. Is IP connectionless? Then how is TCP connection-oriented?
IP is a connectionless datagram service; routers keep no per-connection state. TCP creates a logical connection only at the end hosts (3-way handshake, sequence numbers, ACKs, retransmission). The network core stays connectionless; reliability is end-to-end.

### Q10. Calculate end-to-end delay: 1 packet of 1000 bytes, 3 links each 1 Mbps, ignore propagation.
L/R = 8000 bits / 10^6 bps = 8 ms. With store-and-forward over N = 3 links: 3 × 8 = **24 ms**. If 10 such packets are sent back-to-back: (3 + 10 − 1) × 8 = **96 ms**.

## Advanced

### Q11. Compare message switching vs packet switching for a 6 Mb file over 4 links of 2 Mbps.
- Message switching: 6/2 = 3 s per link × 4 = **12 s**.
- Packet switching, 6 packets of 1 Mb: L/R = 0.5 s, (4 + 6 − 1) × 0.5 = **4.5 s**.
Pipelining makes packet switching much faster. Too-small packets increase header overhead, so there is an optimum size.

### Q12. Why did the Internet choose datagram over virtual circuits?
Robustness (no per-flow state to lose when a router fails, automatic rerouting), simplicity in the core, scalability, and the end-to-end principle (intelligence at hosts). QoS was traded off; later features like MPLS and DiffServ added some VC-like traffic engineering.

### Q13. A VoIP call over the Internet has choppy audio while a circuit-switched call does not. Explain.
Packet switching introduces variable queuing delay (jitter) and loss under congestion; circuit switching reserves constant bandwidth. Mitigations: jitter buffers, QoS marking (DSCP EF) with priority queuing, enough bandwidth, avoiding bufferbloat, and FEC/PLC in codecs.

### Q14. How is MPLS related to virtual circuits?
MPLS sets up Label Switched Paths (via LDP or RSVP-TE). Routers forward on a short label swapped at each hop, like a VCI, instead of a full IP lookup. It gives VC-like benefits (traffic engineering, fast reroute, VPNs) on top of an IP datagram network.

### Q15. What happens to virtual circuits when a switch in the path fails, compared to datagrams?
All VCs through that switch are broken; endpoints must detect the failure and re-establish new circuits (setup delay, lost in-flight data). In a datagram network, routing protocols converge and subsequent packets simply take another path; only packets in flight or queued at the failed node are lost.
