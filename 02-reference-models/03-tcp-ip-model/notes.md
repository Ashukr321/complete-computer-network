# TCP/IP Model

> Reference Models (OSI & TCP/IP) · Topic 3

## Definition

The **TCP/IP model** (Internet protocol suite, DoD model) is the practical layered architecture on which the Internet runs. It was developed by DARPA in the 1970s and is described in **RFC 1122** (communication layers) and **RFC 1123** (application layer). Unlike OSI (a reference model designed first, protocols later), TCP/IP was built around protocols that already worked — TCP and IP.

- **4-layer version (RFC 1122)**: Application, Transport, Internet, Link (Network Access).
- **5-layer version (textbooks such as Kurose/Ross, Tanenbaum, Forouzan)**: Application, Transport, Network, Data Link, Physical — the Link layer split in two.

## How it works

Each layer provides a service to the layer above and uses the service of the layer below. Sending data:

1. **Application** creates the data (e.g. an HTTP request).
2. **Transport** splits it into **segments** (TCP) or **datagrams** (UDP), adds source/destination **ports**, sequence numbers, checksum.
3. **Internet** wraps each segment in an **IP packet** with source/destination **IP addresses** and TTL, routes hop by hop.
4. **Link** wraps the packet in a **frame** with source/destination **MAC addresses** and a trailer (FCS/CRC) for the local hop.
5. **Physical** transmits **bits** as electrical, optical or radio signals.

The receiver reverses the process (**decapsulation**): each layer strips its header and passes the payload up, using the protocol field (EtherType, IP Protocol number, port) to choose the next handler.

## Key concepts / types

### Layers, functions and protocols

| TCP/IP layer (4) | 5-layer name | Main functions | Protocols / tech | PDU | Address used | Devices |
|---|---|---|---|---|---|---|
| Application | Application | User services, data format, session handling | HTTP/HTTPS (80/443), DNS (53), SMTP (25/587), FTP (20/21), SSH (22), DHCP (67/68), SNMP (161), TLS | Data / message | Hostname, URL | Hosts, proxies, L7 load balancers |
| Transport | Transport | Process-to-process delivery, ports, segmentation, reliability, flow and congestion control | TCP, UDP, QUIC (over UDP), SCTP | Segment (TCP) / datagram (UDP) | Port number (16-bit) | Hosts, firewalls (L4) |
| Internet | Network | Logical addressing, routing, fragmentation | IPv4, IPv6, ICMP, IGMP, IPsec, OSPF/BGP (control) | Packet | IP address | Routers, L3 switches |
| Link / Network Access | Data Link | Framing, MAC addressing, error detection, media access | Ethernet (802.3), Wi-Fi (802.11), PPP, ARP*, VLAN 802.1Q | Frame | MAC address (48-bit) | Switches, bridges, NICs |
| (part of Link) | Physical | Bits to signals, encoding, timing | 1000BASE-T, fiber, DSL, radio | Bits | — | Hubs, repeaters, cables |

*ARP sits between Link and Internet (maps IP to MAC); it is usually placed in the Link layer.

### Mapping OSI to TCP/IP

| OSI (7) | TCP/IP (4) | TCP/IP (5) |
|---|---|---|
| 7 Application | Application | Application |
| 6 Presentation | Application | Application |
| 5 Session | Application | Application |
| 4 Transport | Transport | Transport |
| 3 Network | Internet | Network |
| 2 Data Link | Link | Data Link |
| 1 Physical | Link | Physical |

### Encapsulation and PDU names

| Layer | Adds | PDU |
|---|---|---|
| Application | App headers (e.g. HTTP headers) | Message / data |
| Transport | TCP header (20–60 B) or UDP header (8 B) | Segment / datagram |
| Internet | IPv4 header (20–60 B) or IPv6 header (40 B) | Packet |
| Link | Ethernet header (14 B) + FCS trailer (4 B) | Frame |
| Physical | Preamble + SFD (8 B), signal encoding | Bits |

### OSI vs TCP/IP

| Aspect | OSI | TCP/IP |
|---|---|---|
| Layers | 7 | 4 (or 5) |
| Origin | ISO, 1984 (ISO/IEC 7498) | DARPA / IETF, 1970s–1989 |
| Approach | Model first, protocols later | Protocols first, model describes them |
| Nature | Theoretical reference model | Practical, implemented model of the Internet |
| Session / presentation | Separate layers | Merged into Application |
| Network layer service | Connection-oriented and connectionless | Connectionless only (IP) |
| Transport | Connection-oriented emphasis | Both TCP (reliable) and UDP (best-effort) |
| Usage | Teaching, troubleshooting vocabulary ("L2 issue", "L7 LB") | Actual implementation |

### End-to-end flow: loading `https://www.example.com`

1. **DNS** (Application, UDP 53 or DoH): browser resolves `www.example.com` to an IP (cache → OS → resolver).
2. **ARP** (Link): host finds the MAC of its default gateway if not cached.
3. **TCP 3-way handshake** (Transport): SYN, SYN-ACK, ACK to port 443 (or QUIC over UDP 443 for HTTP/3).
4. **TLS handshake** (Application/between L4 and L7): ClientHello with SNI, certificate validation, key exchange (TLS 1.3 = 1 RTT).
5. **HTTP request** (Application): `GET / HTTP/1.1` + headers, encrypted by TLS.
6. **Encapsulation**: TCP segment (src port e.g. 51514, dst 443) → IP packet (src 192.168.1.10, dst server IP) → Ethernet frame (dst MAC = gateway router) → bits.
7. **Routing** (Internet): home router performs NAT, each router decrements TTL and re-frames the packet with new MAC addresses; IP addresses stay the same end to end (apart from NAT).
8. **Server** decapsulates, the web server returns `200 OK` with HTML; browser parses it and fetches CSS/JS/images (more requests on the same connection).
9. **Connection close**: FIN/ACK, or kept alive for reuse.

## Real-world example

Run `tracert www.google.com` (Windows) or `traceroute` (Linux) to see the Internet layer hop by hop; open Wireshark and click a single HTTP packet to see the nested layers: `Frame` → `Ethernet II` → `Internet Protocol Version 4` → `Transmission Control Protocol` → `Transport Layer Security` / `Hypertext Transfer Protocol`. That nesting is TCP/IP encapsulation.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Proven, runs the entire Internet | Layers not cleanly separated (ARP, ICMP, TLS are fuzzy) |
| Vendor-independent, open standards (RFCs) | Link layer underspecified — just "whatever carries IP" |
| Flexible: TCP and UDP choices | Not a good generic model for non-TCP/IP networks |
| Scalable, hierarchical routing | Original design lacked security (added later: IPsec, TLS) |

## Key points to remember

- 4 layers (RFC 1122): Application, Transport, Internet, Link. 5-layer version splits Link into Data Link + Physical.
- OSI 5+6+7 → TCP/IP Application; OSI 1+2 → Link.
- PDUs: data → segment/datagram → packet → frame → bits.
- Addresses: port (L4), IP (L3), MAC (L2).
- IP addresses are end-to-end; MAC addresses change at every hop.
- TCP = reliable, ordered, connection-oriented; UDP = connectionless, best-effort, 8-byte header.
- ICMP and IGMP ride inside IP (protocol numbers 1 and 2); TCP = 6, UDP = 17.
- Mnemonic for OSI top-down: "All People Seem To Need Data Processing".
- Reference: [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122), [Wikipedia – Internet protocol suite](https://en.wikipedia.org/wiki/Internet_protocol_suite).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
