# Definition of Computer Network — Interview Questions & Answers

## Basic

### Q1. What is a computer network?
A collection of two or more autonomous devices connected by wired or wireless links that use common protocols to exchange data and share resources (files, printers, internet access).

### Q2. What are the main components of a computer network?
- Nodes (hosts: PCs, servers, phones)
- Links / transmission media (copper, fiber, radio)
- NICs (with MAC addresses)
- Intermediate devices: hubs, switches, routers, access points, firewalls
- Protocols and network software

### Q3. What are the five components of data communication?
Message, sender, receiver, transmission medium, and protocol. Missing any one means communication cannot happen correctly.

### Q4. What are simplex, half-duplex, and full-duplex?
| Mode | Behaviour | Example |
|---|---|---|
| Simplex | One direction only | TV broadcast, keyboard |
| Half duplex | Both directions, one at a time | Walkie-talkie |
| Full duplex | Both directions simultaneously | Phone call, switched Ethernet |

### Q5. What are the criteria of a good network?
Performance (throughput, latency), reliability (failure frequency, recovery time, robustness), and security (confidentiality, integrity, protection from unauthorised access).

## Intermediate

### Q6. What is the difference between a hub, a switch, and a router?
| Device | Layer | Forwarding basis | Behaviour |
|---|---|---|---|
| Hub | 1 | None | Repeats bits to all ports, one collision domain |
| Switch | 2 | MAC address table | Sends frame only to destination port; each port is its own collision domain |
| Router | 3 | IP routing table | Connects different networks; each interface is its own broadcast domain |

### Q7. What are the three key elements of a protocol?
- **Syntax**: structure/format of data (e.g., header fields).
- **Semantics**: meaning of each field and what action to take.
- **Timing**: when data is sent and how fast (speed matching, sequencing).

### Q8. Difference between bandwidth, throughput and latency?
Bandwidth is the maximum capacity of a link (e.g., 1 Gbps). Throughput is the actual rate achieved (e.g., 600 Mbps due to overhead/congestion). Latency is the time taken for a bit to travel from source to destination (propagation + transmission + queuing + processing delay).

### Q9. What is a MAC address vs an IP address?
MAC: 48-bit physical address of the NIC, used for delivery within a LAN (Layer 2), flat, mostly fixed. IP: logical address (32-bit IPv4 / 128-bit IPv6), hierarchical, used for routing across networks (Layer 3), can change with network.

### Q10. Why is Ethernet over a hub half duplex but over a switch full duplex?
A hub creates one shared collision domain, so devices must use CSMA/CD and take turns. A switch gives each port a dedicated link with separate transmit and receive pairs, so collisions cannot occur and both ends can send at once.

## Advanced

### Q11. Users complain the network is "slow". How do you approach it?
- Measure: `ping` (latency/loss), `tracert`/`traceroute` (which hop adds delay), throughput test (iperf).
- Check link speed/duplex mismatch on NIC and switch port (a classic cause of slowness).
- Check utilisation and errors on switch/router interfaces, Wi-Fi signal and interference.
- Check DNS resolution time, and server-side load. Isolate: one user, one segment, or everyone.

### Q12. How would you make a small office network more reliable?
Redundant links and devices (two uplinks, stacked switches), redundant internet with failover, UPS power, link aggregation, first-hop redundancy (VRRP/HSRP), backups, and monitoring (SNMP, syslog) with alerts.

### Q13. What is a duplex mismatch and its symptoms?
One side is full duplex, the other half duplex (often from auto-negotiation on one side and a hard-coded setting on the other). The half-duplex side sees late collisions and CRC errors; throughput collapses under load while light traffic seems fine. Fix: set both ends to auto or both to the same fixed values.

### Q14. Is a client connected to a mainframe via dumb terminals a computer network?
Strictly no: the terminals are not autonomous, they cannot process independently. A network requires autonomous nodes. Modern thin clients running their own OS do count.
