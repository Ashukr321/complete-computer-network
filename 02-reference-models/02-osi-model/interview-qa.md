# OSI Model — Interview Questions & Answers

## Basic

### Q1. What is the OSI model?
A 7-layer reference model by ISO (ISO/IEC 7498) that standardises network communication functions into layers: Physical, Data Link, Network, Transport, Session, Presentation, Application. Each layer serves the one above and uses the one below.

### Q2. List the layers and their PDUs.
| Layer | PDU |
|---|---|
| Application, Presentation, Session | Data |
| Transport | Segment (TCP) / Datagram (UDP) |
| Network | Packet |
| Data Link | Frame |
| Physical | Bits |

### Q3. Which devices work at which layer?
Hub, repeater, cables: L1. Switch, bridge, NIC, AP: L2. Router, L3 switch: L3. L4 load balancer: L4. Proxy, WAF, application gateway: L7.

### Q4. What is encapsulation?
The process where each layer adds its own header (and L2 also a trailer) to the data from the layer above before passing it down. The receiver reverses this (decapsulation), each layer removing its header.

### Q5. What does the Transport layer do?
Process-to-process delivery using port numbers, segmentation and reassembly, and for TCP: connection setup, reliability (ACKs, retransmission), ordering, flow control and congestion control. UDP gives connectionless, best-effort delivery.

## Intermediate

### Q6. Difference between OSI and TCP/IP models?
OSI has 7 layers and is a theoretical reference model by ISO; TCP/IP has 4 layers (Application, Transport, Internet, Link) and is the practical model used on the internet. OSI's top three layers map to TCP/IP Application; Physical and Data Link map to Link.

### Q7. What are the sub-layers of the Data Link layer?
LLC (Logical Link Control, IEEE 802.2): identifies the network protocol, flow and error control. MAC (Media Access Control): physical addressing, framing, channel access (CSMA/CD, CSMA/CA).

### Q8. At which layer does TLS work? ARP?
TLS is usually placed at the Presentation layer (encryption) though it sits between application and TCP in practice; some call it L4-L7. ARP bridges L3 and L2 — it resolves IP addresses to MAC addresses, so it is often called a "Layer 2.5" protocol.

### Q9. What changes and what stays the same as a packet crosses routers?
Source/destination MAC addresses change at every hop (new frame per link). Source/destination IP addresses remain the same end-to-end (unless NAT). TTL decrements by 1 per router and the IP header checksum is recalculated.

### Q10. Name the functions of Session and Presentation layers.
Session: establishing, maintaining, terminating sessions; dialog control (half/full duplex); synchronisation checkpoints for recovery. Presentation: data translation (character encoding), encryption/decryption, compression.

## Advanced

### Q11. A user cannot open a website. How do you troubleshoot using the OSI model?
- L1: cable plugged, link light, Wi-Fi connected.
- L2: NIC has link, correct VLAN, ARP entry for gateway (`arp -a`).
- L3: valid IP/gateway (`ipconfig`), `ping` gateway and 8.8.8.8, `tracert`.
- L4: port reachable (`Test-NetConnection host -Port 443`, `telnet host 443`), firewall rules.
- L7: DNS resolution (`nslookup`), browser/proxy settings, HTTP status codes, certificate errors.

### Q12. Why is error detection done at both Data Link and Transport layers?
L2 FCS (CRC-32) catches bit errors on each individual link but cannot detect errors introduced inside routers (memory, processing) or lost packets. The L4 checksum and TCP's ACK/retransmission provide end-to-end assurance. This follows the end-to-end principle.

### Q13. Which layer is a "Layer 3 switch" and how does it differ from a router?
It forwards at L2 and also routes between VLANs at L3 in hardware (ASICs), very fast, mainly for LAN inter-VLAN routing. Routers have richer WAN interfaces and features (NAT, VPN, advanced routing protocols, deep buffers) for connecting different networks.

### Q14. Where would you place a load balancer and what does L4 vs L7 mean?
L4 load balancers distribute by IP/port (TCP/UDP) without reading content — fast, protocol-agnostic. L7 load balancers inspect HTTP (URL path, headers, cookies) to route, terminate TLS, and do content-based routing, at higher CPU cost. Example: AWS NLB (L4) vs ALB (L7).

### Q15. What is the maximum payload of a standard Ethernet frame and why does it matter at L3?
MTU is 1500 bytes of payload (frame 1518 bytes with header and FCS, excluding preamble). IP packets larger than the path MTU must be fragmented (IPv4) or dropped with ICMP "Packet Too Big" (IPv6), so tunnels/VPNs adding headers can cause MTU problems.
