# OSI Model

> Reference Models (OSI & TCP/IP) · Topic 2

## Definition

The **OSI (Open Systems Interconnection) reference model** is a conceptual 7-layer framework published by ISO (ISO/IEC 7498-1, 1984) that describes how data moves from an application on one device to an application on another. Each layer provides services to the layer above and uses services of the layer below. It is a reference model; the internet actually runs on the TCP/IP model, but OSI terms (Layer 2, Layer 3, Layer 7) are used everywhere.

## How it works

**Encapsulation (sender, top to bottom):**
1. **L7–L5**: application creates data; L6 formats/encrypts/compresses; L5 manages the session.
2. **L4 Transport**: splits data into **segments** (TCP) or **datagrams** (UDP), adds source/destination ports, sequence numbers, checksum.
3. **L3 Network**: adds IP header (source/destination IP, TTL) → **packet**.
4. **L2 Data Link**: adds MAC header (source/destination MAC, type) and trailer (FCS/CRC) → **frame**.
5. **L1 Physical**: converts frame to **bits** — electrical, optical or radio signals.

**Decapsulation (receiver, bottom to top):** each layer reads and removes its own header, checks it (e.g., FCS, checksum), and passes the payload up until the application gets the original data.

Communication is logically **peer-to-peer**: layer N on the sender talks to layer N on the receiver using that layer's header.

## Key concepts / types

### The 7 layers

| # | Layer | Main function | PDU | Devices | Protocols / examples |
|---|---|---|---|---|---|
| 7 | **Application** | Network services to user apps | Data | Gateway, L7 firewall, proxy | HTTP, HTTPS, FTP, SMTP, DNS, DHCP, SSH, SNMP |
| 6 | **Presentation** | Translation, encryption, compression, data format | Data | — | TLS/SSL (often placed here), JPEG, MPEG, ASCII, Unicode |
| 5 | **Session** | Establish, manage, terminate sessions; dialog control, checkpoints/sync | Data | — | NetBIOS, RPC, PPTP, SOCKS |
| 4 | **Transport** | End-to-end (process-to-process) delivery, ports, segmentation, flow and error control, reliability | Segment (TCP) / Datagram (UDP) | L4 load balancer, firewall | TCP, UDP, SCTP |
| 3 | **Network** | Logical addressing, routing, path selection, fragmentation | Packet | Router, L3 switch | IPv4, IPv6, ICMP, IPsec, OSPF, BGP |
| 2 | **Data Link** | Framing, physical (MAC) addressing, error detection (CRC), media access control | Frame | Switch, bridge, NIC, AP | Ethernet (802.3), Wi-Fi (802.11), PPP, ARP*, VLAN (802.1Q), STP |
| 1 | **Physical** | Transmission of raw bits; voltages, cables, connectors, bit rate, topology | Bits | Hub, repeater, cable, modem, transceiver | RJ45, 10/100/1000BASE-T, fiber, DSL, USB physical |

*ARP is usually placed between L2 and L3 (maps IP to MAC).

Data Link has two sub-layers: **LLC** (Logical Link Control, IEEE 802.2 — flow/error control, multiplexing protocols) and **MAC** (Media Access Control — addressing, channel access like CSMA/CD).

### Layer groupings

| Group | Layers | Concern |
|---|---|---|
| Upper (host / application) layers | 7, 6, 5 | Software, user data |
| Heart / interface | 4 | End-to-end reliability |
| Lower (media / network support) layers | 3, 2, 1 | Moving data across the network |

### Addresses per layer

| Layer | Address | Size |
|---|---|---|
| Transport | Port number | 16 bits (0–65535) |
| Network | IP address | 32 bits (IPv4) / 128 bits (IPv6) |
| Data Link | MAC address | 48 bits |

### OSI vs TCP/IP

| OSI | TCP/IP (4-layer, RFC 1122) |
|---|---|
| Application, Presentation, Session | Application |
| Transport | Transport |
| Network | Internet |
| Data Link, Physical | Link (Network Access) |

| Point | OSI | TCP/IP |
|---|---|---|
| Type | Reference / theoretical model | Practical, implemented model |
| Layers | 7 | 4 (some texts use 5) |
| Developed by | ISO | US DoD / IETF |
| Protocols | Defined after the model | Model built around protocols |

### Mnemonics

- Top-down (7→1): **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing.
- Bottom-up (1→7): **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way.

## Real-world example

Loading `https://example.com`:
- L7 HTTP GET; L6 TLS encrypts; L5 TLS/HTTP session maintained.
- L4 TCP segment, source port e.g. 52341 → destination port 443.
- L3 IP packet from 192.168.1.10 to the server IP; routers decrement TTL and forward.
- L2 Ethernet/Wi-Fi frame to the default gateway's MAC (found via ARP); MAC header rewritten at each hop.
- L1 bits over Wi-Fi radio, copper, then fiber.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Standard vocabulary for troubleshooting ("L2 issue") | Theoretical; not strictly implemented |
| Modularity — change one layer without others | Session/presentation functions often merged into apps |
| Interoperability between vendors | Some functions duplicated across layers (error control at L2 and L4) |
| Easier teaching and design | Protocols like TLS, ARP, MPLS do not fit one layer cleanly |

## Key points to remember

- 7 layers: Physical, Data Link, Network, Transport, Session, Presentation, Application.
- PDUs: bits → frame → packet → segment/datagram → data.
- Hub/repeater = L1, switch/bridge = L2, router = L3, L4 = ports (TCP/UDP), L7 firewall/proxy = L7.
- Only Data Link adds a trailer (FCS) as well as a header.
- MAC addresses change hop-by-hop; IP addresses stay end-to-end (except NAT).
- Transport = process-to-process; Network = host-to-host; Data Link = node-to-node (hop-to-hop).
- OSI is ISO's reference model; TCP/IP is what the internet runs.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
