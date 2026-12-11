# Principles of Layering — Interview Questions & Answers

## Basic

### Q1. Why are networks designed in layers?
To manage complexity. Each layer solves one class of problem (separation of concerns), hides its implementation behind a service (abstraction), and can be replaced independently (modularity). Standard interfaces between layers let different vendors' products interoperate and make troubleshooting systematic.

### Q2. Differentiate service, interface and protocol.
A service is the set of operations a layer offers to the layer above (what). An interface defines how the upper layer accesses that service: primitives, parameters, SAPs (how). A protocol is the set of rules and message formats peer entities in the same layer on different machines use (horizontal). A layer can change its protocol without affecting users as long as the service stays the same.

### Q3. What are PDU and SDU?
The SDU is the data handed to layer N by layer N+1. Layer N adds its header (and maybe trailer) to form its PDU. PDU(N) = header(N) + SDU(N), and PDU(N) becomes SDU(N-1). PDU names: segment/datagram (L4), packet (L3), frame (L2), bits (L1).

### Q4. What is a Service Access Point? Give examples.
The point/address where an upper layer accesses a lower layer's service, used for multiplexing. Examples: TCP/UDP port numbers (app to transport), IP protocol field 6/17/1 (transport to network), EtherType 0x0800/0x86DD/0x0806 (network to link).

### Q5. What is peer-to-peer (virtual) communication?
Layer N on one host logically exchanges PDUs with layer N on the other host using the layer-N protocol, as if directly connected. Physically, data goes down the sender's stack, across the medium, and up the receiver's stack; only the physical layer communicates directly.

## Intermediate

### Q6. Name the design issues common to all layers.
Addressing, error control, flow control, multiplexing/demultiplexing, routing, fragmentation/reassembly, connection management and ordering. Each appears at several layers, e.g. addressing as MAC (L2), IP (L3) and ports (L4); error control as CRC (L2) and TCP checksum + ARQ (L4).

### Q7. Connection-oriented vs connectionless service?
Connection-oriented services set up state before data transfer, keep order, and usually confirm delivery (TCP, virtual circuits). Connectionless services send each message independently with full addressing, no setup, no ordering guarantee (IP, UDP, Ethernet). Reliability is a separate property: there are reliable connectionless (802.11 ACKed frames) and unreliable connection-oriented services.

### Q8. Explain the four service primitives.
REQUEST: user asks provider to act. INDICATION: provider tells the remote user an event occurred. RESPONSE: remote user answers. CONFIRM: provider tells the initiator the outcome. Confirmed services (CONNECT) use all four; unconfirmed services (datagram DATA) use only REQUEST and INDICATION.

### Q9. Map service primitives to socket calls for a TCP connection.
connect() on the client = CONNECT.request; the SYN arriving at the listening server = CONNECT.indication; accept() = CONNECT.response; connect() returning successfully on the client = CONNECT.confirm. send()/recv() are DATA.request/DATA.indication; close() is DISCONNECT.request.

### Q10. What is the end-to-end principle?
Functions such as reliability, security and duplicate suppression can only be implemented completely at the endpoints, because only they know the application's correctness criteria and errors can occur anywhere (including router memory). In-network implementations are only performance optimizations. This is why IP is best-effort and TCP/TLS run on hosts.

## Advanced

### Q11. An app sends 200 B over TCP/IPv4/Ethernet with no options. What is the frame-level and wire-level efficiency?
Overhead = TCP 20 + IP 20 + Ethernet header 14 + FCS 4 = 58 B. Frame = 258 B, efficiency = 200/258 = 77.5%. On the wire add preamble+SFD 8 B and inter-frame gap 12 B: 278 B, efficiency = 200/278 = 71.9%.

### Q12. Give examples of layer violations and why they exist.
The TCP/UDP checksum includes an IP pseudo-header (source/destination IP, protocol, length), so L4 depends on L3 addresses. NAT/PAT routers rewrite L4 ports and must recompute the L4 checksum; FTP/SIP ALGs even rewrite L7 payloads. MPLS is "layer 2.5". Firewalls and load balancers inspect L4–L7. They exist for practicality: address shortage, security, performance.

### Q13. After NAT translation, the TCP checksum is wrong and connections fail. Why?
NAT changed the source IP (and port), which are covered by the TCP checksum via the pseudo-header. The NAT device must incrementally update both the IP header checksum and the TCP/UDP checksum. A buggy NAT or a checksum-offload misconfiguration that only fixes the IP checksum causes receivers to drop segments silently. Check with a packet capture on the receiving side.

### Q14. Wi-Fi already retransmits lost frames. Why does TCP still need reliability?
By the end-to-end principle, link-layer ARQ only covers one hop. Packets can be dropped in router queues, corrupted in memory, or lost on other hops. Only TCP at the endpoints can guarantee complete delivery. Link-layer retransmission is still useful because it recovers faster than TCP timeouts and keeps TCP from misreading wireless loss as congestion.

### Q15. What are the main criticisms of strict layering and how do modern protocols respond?
Overhead from many headers and copies, duplicated functions, and information hiding (TCP cannot tell congestion from radio loss). Responses: cross-layer designs such as TCP segmentation offload and checksum offload to NICs, explicit congestion notification (ECN) letting L3 signal L4, and QUIC, which merges transport reliability and TLS in user space over UDP to avoid middlebox ossification and cut handshake latency.
