# Principles of Layering

> Reference Models (OSI & TCP/IP) · Topic 1

Related: [OSI Model](../02-osi-model/notes.md) · [TCP/IP Model](../03-tcp-ip-model/notes.md) · [NAT vs PAT](../../05-network-layer/08-nat-vs-pat/notes.md)

## Definition

**Layering** is the design principle of organizing a network's functions into a **stack of layers**, where each layer:

- provides a well-defined **service** to the layer directly above it,
- uses only the services of the layer directly below it,
- talks to its **peer** (the same layer on the remote machine) using a **protocol**.

A set of layers and their protocols is called a **network architecture**; the list of protocols actually used (one per layer) is a **protocol stack** (e.g. HTTP / TCP / IP / Ethernet).

## Why layering?

| Goal | What it means | Example |
|---|---|---|
| **Modularity** | Each layer is an independent module that can be built, tested and replaced on its own | Swap Ethernet for Wi-Fi without changing TCP or HTTP |
| **Abstraction (information hiding)** | A layer sees only the service of the layer below, not how it is implemented | TCP sees "send a datagram to IP address X", not fibre, copper or radio |
| **Separation of concerns** | Each layer solves one class of problem | Routing in L3, reliability in L4, bit encoding in L1 |
| **Interoperability / standardization** | Vendors implement one layer to a standard interface | Any NIC vendor works with any OS TCP/IP stack |
| **Easier troubleshooting** | Isolate faults layer by layer (bottom-up / top-down) | Link up? IP reachable? Port open? App responding? |

## How it works

1. An application on host A hands data to layer N (e.g. the transport layer) through the interface at a **Service Access Point (SAP)**.
2. Layer N treats that data as its **SDU** (Service Data Unit), adds its own **header** (and sometimes a trailer) carrying protocol control information (PCI), producing its **PDU**.
3. The layer-N PDU is passed down and becomes the **SDU of layer N-1**, which adds its own header. This repeats down to the physical layer: **encapsulation**.
4. Bits travel across the physical medium. Intermediate devices only process the layers they implement (a switch up to L2, a router up to L3).
5. On host B each layer strips its header, acts on it (check FCS, check destination address, reorder segments...) and passes the payload up: **decapsulation**.
6. Logically, layer N on A talks to layer N on B (**virtual / peer-to-peer communication**); physically, data only flows vertically down the stack on A and up the stack on B (only layer 1 actually communicates directly).

**Formula:** PDU(N) = Header(N) + SDU(N), and SDU(N-1) = PDU(N).

## Key concepts / types

### Service vs interface vs protocol

| Term | Direction | Defines | Analogy |
|---|---|---|---|
| **Service** | Vertical (layer N to N+1) | *What* operations a layer offers (e.g. reliable byte stream) | What the post office promises: deliver a letter |
| **Interface** | Vertical (between adjacent layers in one host) | *How* the upper layer accesses the service: parameters, primitives, SAP | The post-box slot and the form you fill |
| **Protocol** | Horizontal (layer N to peer layer N) | Format and meaning of messages exchanged between peers, and the rules | How post offices route and hand over mail bags among themselves |

Key insight: a layer can change its **protocol** freely as long as the **service** it offers stays the same. Services relate to interfaces; protocols relate to packets.

### Service Access Point (SAP)

A SAP is the address/point at which layer N+1 accesses layer N's services. Examples:

| Layer boundary | SAP |
|---|---|
| Application to transport | **Port number** (TCP/UDP) or socket |
| Transport to network | **IP protocol number** (6 = TCP, 17 = UDP, 1 = ICMP) |
| Network to data link | **EtherType** (0x0800 IPv4, 0x86DD IPv6, 0x0806 ARP) or LLC DSAP/SSAP |

### PDU names per layer

| Layer (TCP/IP) | PDU name | Header adds (typical) | Header size |
|---|---|---|---|
| Application | Message / data | App headers (HTTP headers) | Variable |
| Transport | **Segment** (TCP) / **datagram** (UDP) | Ports, seq/ack, checksum, window | 20–60 B (TCP), 8 B (UDP) |
| Network | **Packet** (datagram) | Src/dst IP, TTL, protocol, header checksum | 20–60 B (IPv4), 40 B (IPv6) |
| Data link | **Frame** | Src/dst MAC, EtherType + **trailer** FCS | 14 B header + 4 B FCS (Ethernet) |
| Physical | **Bits / symbols** | Preamble, line coding | 8 B preamble + SFD |

### Worked example: header overhead

An application sends 1000 bytes using TCP (20 B) over IPv4 (20 B) over Ethernet (14 B header + 4 B FCS).

- Bytes in the frame = 1000 + 20 + 20 + 14 + 4 = **1058 B**
- Efficiency = 1000 / 1058 = **94.5%**
- On the wire add preamble+SFD (8 B) and inter-frame gap (12 B): 1078 B, efficiency = 1000 / 1078 = **92.8%**

Same headers with a 100-byte payload: 100 / (100 + 58) = **63.3%** (frame-level). Small messages are hurt most by layering overhead.

### Design issues present at every layer

| Issue | Question it answers | Examples by layer |
|---|---|---|
| **Addressing** | Who is the sender/receiver? | MAC (L2), IP (L3), port (L4) |
| **Error control** | Was data corrupted or lost? | CRC (L2), IP header checksum (L3), TCP checksum + ARQ (L4) |
| **Flow control** | Is the sender too fast for the receiver? | Sliding window (L2 HDLC), TCP receive window (L4) |
| **Multiplexing / demultiplexing** | How do many users share one channel/connection? | EtherType (L2), protocol field (L3), ports (L4) |
| **Routing** | Which path should data take? | IP routing (L3); bridging/STP (L2) |
| **Fragmentation / reassembly** | What if the message is larger than the layer below allows? | IPv4 fragmentation, TCP segmentation (MSS) |
| **Connection management** | Set up and tear down state? | TCP handshake, PPP LCP |
| **Ordering** | Is data delivered in sequence? | TCP sequence numbers |

### Connection-oriented vs connectionless services

| Feature | Connection-oriented | Connectionless |
|---|---|---|
| Model | Telephone: set up, use, release | Postal: each message stands alone |
| Setup phase | Yes (e.g. TCP 3-way handshake) | No |
| Ordering | Usually guaranteed | Not guaranteed |
| Per-message addressing | Only at setup (or a connection ID) | Full address in every message |
| Reliability | Often reliable (acknowledged) | Often unreliable (datagram) |
| Examples | TCP, virtual circuits (ATM, Frame Relay, MPLS LSP) | UDP, IP, Ethernet |

Combinations exist: **reliable connectionless** (acknowledged datagram, e.g. 802.11 MAC ACKs) and **unreliable connection-oriented** (e.g. digitized voice over a circuit).

### Service primitives

Primitives are the operations a user invokes on a service (OSI terminology):

| Primitive | Issued by | Meaning |
|---|---|---|
| **REQUEST** | Initiating user to its service provider | "Please do something" (connect, send) |
| **INDICATION** | Provider to the remote user | "Something happened" (a connection request arrived) |
| **RESPONSE** | Remote user to its provider | "Here is my answer" (accept/reject) |
| **CONFIRM** | Provider to the initiating user | "Your request has been answered" |

- **Confirmed service**: uses all four (e.g. CONNECT).
- **Unconfirmed service**: only REQUEST and INDICATION (e.g. DATA in a datagram service).

Mapping to Berkeley sockets (TCP): `connect()` = CONNECT.request; SYN arriving at server = CONNECT.indication; `accept()` = CONNECT.response; `connect()` returning = CONNECT.confirm. Similarly `send()` / `recv()` = DATA.request / DATA.indication; `close()` = DISCONNECT.request.

## Criticisms of layering

| Criticism | Explanation |
|---|---|
| **Overhead** | Every layer adds headers, copies and processing; hurts small packets (see 63.3% example) |
| **Duplicate functionality** | Error checks at L2, L3 and L4; flow control at several layers |
| **Hides useful information** | TCP cannot tell wireless loss from congestion loss, so it slows down unnecessarily |
| **Cross-layer optimization** is sometimes needed | Wireless rate adaptation, TCP offload (TSO/LRO), QUIC merging transport + TLS |
| **Layer violations** in real protocols | See below |
| **OSI-specific** | Session and presentation layers nearly empty; data link and network layers overloaded |

### Real layer violations

- **TCP/UDP checksum pseudo-header**: the L4 checksum covers source/destination IP addresses (L3 info), so TCP depends on the IP layer's addressing. This is why NAT must also fix the TCP/UDP checksum.
- **NAT/PAT**: a "network-layer" device rewrites transport-layer ports and must understand L4 (and even L7 for FTP/SIP ALGs).
- **Firewalls / load balancers / DPI**: L3 devices inspecting L4–L7.
- **MPLS** sits "between" L2 and L3 (called layer 2.5).
- **ICMP** is carried inside IP yet is part of the network layer; **ARP** maps L3 to L2 addresses.
- **TLS** runs over TCP but below applications, fitting no single OSI layer cleanly.

## End-to-end principle

Formulated by Saltzer, Reed and Clark (1984): *a function can be completely and correctly implemented only with the knowledge of the application at the endpoints*. Therefore:

- Put functions like reliability, encryption and duplicate suppression **at the end hosts**, not in the network core.
- Network-level versions are **performance optimizations only** (e.g. link-layer retransmission on Wi-Fi speeds up recovery but cannot replace end-to-end checks, because errors can occur in router memory or host buses).
- Leads to the "dumb network, smart endpoints" design of the Internet: IP is simple best-effort; TCP at hosts gives reliability.
- Middleboxes (NAT, firewalls, proxies) violate this principle and cause ossification (hard to deploy new transport protocols, one reason QUIC runs over UDP).

Classic example: **careful file transfer**. Even if every hop is reliable, the file can still be corrupted on disk or in a buffer, so the application must verify an end-to-end checksum anyway.

## Real-world example

Loading `https://example.com`:

1. Browser builds HTTP request (L7), TLS encrypts it.
2. TCP segments it, adds ports 51000 to 443 (SAP = port).
3. IP adds 192.168.1.10 to 93.184.215.14, protocol = 6 (SAP for TCP).
4. Ethernet adds MACs of the laptop and the gateway, EtherType 0x0800 (SAP for IPv4) and FCS.
5. The home router decapsulates up to L3 (plus NAT rewrites L4 ports, a layer violation), re-encapsulates in a new L2 frame for the ISP link.
6. The server decapsulates layer by layer, demultiplexing using EtherType, protocol number, then port 443.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Simplifies design of a huge system | Header and processing overhead |
| Independent evolution of layers | Redundant functions across layers |
| Standard interfaces enable multi-vendor networks | Strict layering hides useful info, prevents optimizations |
| Easier teaching, testing and troubleshooting | Real protocols violate layering anyway |

## Key points to remember

- Service = what (vertical), interface = how to access it (vertical), protocol = peer rules (horizontal).
- Peer layers communicate **virtually**; actual data flows down, across the medium, and up.
- PDU(N) = header(N) + SDU(N); PDU(N) becomes SDU(N-1).
- SAPs: ports (L4), protocol number (L3), EtherType (L2).
- Common design issues: addressing, error control, flow control, multiplexing, routing, fragmentation.
- Four primitives: REQUEST, INDICATION, RESPONSE, CONFIRM; confirmed vs unconfirmed services.
- Layer violations: TCP pseudo-header, NAT, DPI, MPLS (2.5).
- End-to-end principle: correctness at endpoints; in-network functions only for performance.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
