# Data Link Layer Protocols — Interview Questions & Answers

## Basic

### Q1. What are the main functions of the data link layer?
Framing, physical (MAC) addressing, error control (CRC detection, optional retransmission), flow control, and media access control on shared links. It provides hop-to-hop delivery, unlike the Transport layer's end-to-end delivery.

### Q2. What are the LLC and MAC sublayers?
- **LLC (IEEE 802.2)**: upper sublayer, interfaces with the Network layer, identifies the L3 protocol, optional flow/error control.
- **MAC**: lower sublayer, framing, MAC addresses, FCS, deciding when to transmit (CSMA/CD, CSMA/CA).

### Q3. Describe the Ethernet II frame format.
Preamble (7 B) + SFD (1 B), destination MAC (6), source MAC (6), EtherType (2, e.g. 0x0800 IPv4), payload (46–1500), FCS (4, CRC-32). Frame size 64–1518 bytes without preamble.

### Q4. What is the difference between PPP and SLIP?
SLIP only frames IP packets with an END byte: no error detection, no authentication, no address negotiation, IP only. PPP adds FCS, LCP link negotiation, PAP/CHAP authentication, NCPs (IPCP assigns IP addresses) and multi-protocol support. PPP replaced SLIP and is used today in PPPoE.

### Q5. What is CSMA/CD?
Carrier Sense Multiple Access with Collision Detection, used by half-duplex Ethernet: listen before transmitting, keep listening while transmitting, on collision send a 32-bit jam signal and wait a random backoff (binary exponential, up to 16 attempts). Modern full-duplex switched Ethernet does not need it.

## Intermediate

### Q6. Why does Wi-Fi use CSMA/CA instead of CSMA/CD?
A radio cannot listen while transmitting (its own signal drowns others), and the **hidden node problem** means two stations may not hear each other but collide at the AP. So 802.11 avoids collisions: wait DIFS + random backoff, optionally RTS/CTS to reserve the medium (NAV), and require an ACK for each unicast frame.

### Q7. Explain the HDLC frame types.
- **I-frame**: user data, send sequence N(S), receive sequence N(R) for piggybacked ACK.
- **S-frame**: control only — RR, RNR, REJ (go-back-N), SREJ (selective repeat).
- **U-frame**: link setup/teardown — SABM, SNRM, DISC, UA, FRMR.
HDLC uses flag `01111110` and bit stuffing.

### Q8. Derive ALOHA efficiencies.
Assuming Poisson arrivals with load G frames per frame time:
- Pure ALOHA: vulnerable time 2T, S = G·e^(-2G); max at G = 0.5 → 1/(2e) ≈ **18.4%**.
- Slotted ALOHA: vulnerable time T, S = G·e^(-G); max at G = 1 → 1/e ≈ **36.8%**.

### Q9. What is 802.1Q VLAN tagging?
A 4-byte tag inserted after the source MAC: TPID 0x8100, 3-bit PCP (priority, 802.1p), 1-bit DEI, 12-bit VLAN ID (1–4094 usable). Trunk ports carry tagged frames for many VLANs; access ports carry untagged frames for one VLAN. Max frame size becomes 1522 bytes.

### Q10. Why is the minimum Ethernet frame 64 bytes?
For CSMA/CD the sender must still be transmitting when a collision from the farthest end returns, so frame time ≥ 2 × propagation delay. At 10 Mbps with max network length (~2500 m with repeaters), that is 51.2 µs = 512 bits = 64 bytes. Short payloads are padded.

## Advanced

### Q11. A switch network goes down with 100% CPU and flooding after someone connects a second cable between two switches. What happened and how do you prevent it?
A Layer 2 loop: Ethernet frames have no TTL, so broadcasts circulate forever (broadcast storm) and MAC tables flap. Prevention: enable **STP/RSTP (802.1D/802.1w)** or MSTP, BPDU Guard on access ports, PortFast on edge ports, storm control, and root bridge placement by setting priority.

### Q12. Compare Stop-and-Wait, Go-Back-N and Selective Repeat at the data link layer.
| | Window (sender/receiver) | On error |
|---|---|---|
| Stop-and-Wait | 1 / 1 | Resend single frame |
| Go-Back-N | 2^m − 1 / 1 | Resend lost frame and all after it (HDLC REJ) |
| Selective Repeat | 2^(m−1) / 2^(m−1) | Resend only the lost frame (HDLC SREJ) |

### Q13. Why is there no ACK in Ethernet but there is in Wi-Fi?
Wired links have very low bit error rates (~10^-12), so Ethernet just drops bad frames and lets TCP recover. Wireless has high error and collision rates and senders cannot detect collisions, so 802.11 uses link-layer ACKs and retransmissions to avoid triggering slow TCP recovery.

### Q14. How do you troubleshoot CRC errors on a switch port?
`show interfaces` shows input errors/CRC counters. CRC errors usually mean physical problems: bad/long cable (>100 m for copper), interference, faulty SFP/NIC, or **duplex mismatch** (late collisions on the half-duplex side). Fix by replacing cabling, checking optics, and setting both sides to auto-negotiate.

### Q15. Your ISP connection uses PPPoE and some sites hang while others load. Why?
PPPoE adds 8 bytes of overhead, so MTU drops from 1500 to 1492. If ICMP "Fragmentation Needed" is blocked, Path MTU Discovery fails and large packets (e.g. TLS certificates) are dropped silently — a PMTU black hole. Fix with TCP MSS clamping on the router (`ip tcp adjust-mss 1452`) or lowering MTU.
