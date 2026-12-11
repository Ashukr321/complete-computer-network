# Definition of Computer Network

> Network Fundamentals · Topic 1

## Definition

A **computer network** is a set of two or more autonomous computing devices (nodes) interconnected by communication links (wired or wireless) that follow a common set of rules (**protocols**) so they can exchange data and share resources.

- *Autonomous*: each node can work on its own (a terminal hanging off a mainframe is not a network in the strict sense).
- *Interconnected*: there is a path (direct or via intermediate devices) between nodes.
- *Protocols*: agreed rules on format, timing, and error handling (e.g., TCP/IP, Ethernet, Wi-Fi).

## How it works

1. An application on the sender creates a **message** (e.g., an HTTP request).
2. The network stack breaks it into units and adds headers (addresses, port numbers, checksums) — **encapsulation**.
3. The **NIC** converts frames to signals (electrical, light, radio) and puts them on the **medium**.
4. **Switches** forward frames inside a LAN using MAC addresses; **routers** forward packets between networks using IP addresses.
5. The receiver's NIC turns signals back into frames, the stack strips headers (**decapsulation**) and hands data to the target application.
6. Protocols handle acknowledgements, retransmission, and flow/congestion control where needed (e.g., TCP).

## Key concepts / types

### Components of a network

| Component | Role | Example |
|---|---|---|
| Node / host | End device that sends/receives data | PC, phone, server, printer, IoT sensor |
| Link / medium | Physical or wireless path | Twisted pair (Cat6), fiber, coax, Wi-Fi, 5G |
| NIC (Network Interface Card) | Connects a node to the medium; has a 48-bit MAC address | Ethernet card, Wi-Fi adapter |
| Hub | Layer-1 repeater, broadcasts to all ports (legacy) | 10BASE-T hub |
| Switch | Layer-2 device, forwards frames by MAC table | Cisco Catalyst |
| Router | Layer-3 device, forwards packets between networks by IP | Home router, core router |
| Access point | Bridges wireless clients to wired LAN | Wi-Fi AP |
| Modem | Modulates/demodulates signals for ISP line | DSL / cable modem |
| Firewall | Filters traffic based on rules | pfSense, cloud security groups |
| Protocols | Rules for communication | TCP, IP, HTTP, Ethernet |
| Software / NOS | Manages network resources | Windows Server, Linux networking stack |

### Goals / uses

- **Resource sharing** — printers, storage, internet connection.
- **Communication** — email, chat, VoIP, video conferencing.
- **Information sharing / access** — web, databases, cloud.
- **Reliability** — redundant copies and alternate paths.
- **Scalability & cost reduction** — centralised servers, thin clients.
- **Distributed / remote computing** — cloud, remote work, IoT.

### Network criteria

| Criterion | Measured by |
|---|---|
| **Performance** | Throughput, bandwidth, latency (delay), jitter; transit time and response time; depends on number of users, medium, hardware, software |
| **Reliability** | Frequency of failure, mean time to recover (MTTR), robustness in catastrophe |
| **Security** | Protection from unauthorised access, data integrity, confidentiality, recovery from breaches |

### Five components of data communication

| Component | Meaning |
|---|---|
| **Message** | The information to send (text, numbers, image, audio, video) |
| **Sender** | Device that sends the message |
| **Receiver** | Device that receives the message |
| **Transmission medium** | Physical path (cable, fiber, radio waves) |
| **Protocol** | Set of rules governing communication (syntax, semantics, timing) |

Data communication must provide: **delivery** (to correct destination), **accuracy** (no corruption), **timeliness** (on time, e.g. real-time video), and low **jitter** (uniform delay).

### Transmission modes (data flow)

| Mode | Direction | Capacity use | Example |
|---|---|---|---|
| **Simplex** | One way only | Full capacity one direction | Keyboard to CPU, TV/radio broadcast |
| **Half duplex** | Both ways, one at a time | Full capacity to whichever is sending | Walkie-talkie, Ethernet hub (CSMA/CD) |
| **Full duplex** | Both ways simultaneously | Capacity shared or separate channels | Telephone call, switched Ethernet, TCP connection |

## Real-world example

Opening a website from home: your laptop (node) with a Wi-Fi NIC connects to an access point/router (wireless medium). The router forwards packets through the ISP's modem and routers across the internet to a web server. DNS translates the name to an IP, TCP sets up a full-duplex connection, and HTTP carries the request/response.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Resource and data sharing | Security threats (malware, intrusion) |
| Fast communication | Setup and maintenance cost |
| Centralised management and backup | Single points of failure (e.g., central switch/server) |
| Scalability, flexibility | Requires skilled administration |
| Cost saving through shared hardware | Performance can degrade under congestion |

## Key points to remember

- Network = autonomous nodes + links + protocols.
- Switch = Layer 2 (MAC), Router = Layer 3 (IP), Hub = Layer 1 (broadcasts).
- MAC address = 48 bits, burned into NIC; IPv4 = 32 bits, IPv6 = 128 bits.
- Criteria: performance, reliability, security.
- Five data-communication components: message, sender, receiver, medium, protocol.
- Protocol elements: syntax (format), semantics (meaning), timing (when and how fast).
- Simplex (one way), half duplex (both, not simultaneous), full duplex (both, simultaneous).
- Bandwidth = capacity; throughput = actual achieved rate; latency = delay.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
