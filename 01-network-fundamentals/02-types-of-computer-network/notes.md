# Types of Computer Network

> Network Fundamentals · Topic 2

## Definition

Computer networks are classified mainly in two ways:

1. **By geographical span** — how large an area the network covers: PAN, LAN, CAN, MAN, WAN (plus WLAN, SAN).
2. **By architecture** — how roles are distributed among nodes: peer-to-peer, client-server, hybrid.

## How it works

- **Small area networks** (PAN, LAN) use short-range, high-speed, privately owned media such as Bluetooth, Ethernet and Wi-Fi.
- **Larger networks** (MAN, WAN) interconnect many LANs using routers and leased lines, fiber, MPLS, satellites or the public internet, often owned by telecom providers.
- **Architecture** decides who provides services: in client-server a dedicated server answers requests; in P2P every peer is both client and server.

## Key concepts / types

### By geography

| Type | Full form | Range | Typical speed | Ownership | Technology / Example |
|---|---|---|---|---|---|
| **PAN** | Personal Area Network | ~1–10 m | Low–medium | Individual | Bluetooth, USB, smartwatch-to-phone |
| **LAN** | Local Area Network | Room/building, up to ~1 km | 100 Mbps – 10/100 Gbps | Private | Ethernet (IEEE 802.3), office network |
| **WLAN** | Wireless LAN | ~30–100 m per AP | Up to multi-Gbps (Wi-Fi 6/7) | Private | Wi-Fi (IEEE 802.11) |
| **CAN** | Campus Area Network | Few km (campus) | High | Private (org/university) | Multiple LANs across university buildings |
| **MAN** | Metropolitan Area Network | City, ~5–50 km | High | Private or public/ISP | Cable TV network, city fiber ring, WiMAX (802.16) |
| **WAN** | Wide Area Network | Country/continent/global | Varies, usually lower per link than LAN | Telecom / public | Internet, MPLS, leased lines |
| **SAN** | Storage Area Network | Data center | Very high | Private | Fibre Channel, iSCSI — block storage for servers |

Note: "SAN" sometimes also means System/Server Area Network; in interviews it nearly always means Storage Area Network.

### LAN vs MAN vs WAN

| Feature | LAN | MAN | WAN |
|---|---|---|---|
| Area | Building/campus | City | Country/world |
| Speed | Highest | Medium-high | Lower (per link) |
| Latency/propagation delay | Lowest | Medium | Highest |
| Error rate | Low | Medium | Higher |
| Cost | Low | Medium | High |
| Fault tolerance / maintenance | Easy | Harder | Hardest |
| Ownership | Single organisation | Org or provider | Usually multiple providers |
| Media | Twisted pair, Wi-Fi | Fiber, coax | Fiber, satellite, microwave |

### By architecture

| Feature | Peer-to-peer (P2P) | Client-server |
|---|---|---|
| Roles | Every node is both client and server | Dedicated server(s), clients request |
| Central control | None | Server centrally manages resources/security |
| Cost | Cheap, no dedicated server | Costly server hardware/software |
| Scalability | Good for small networks (classic workgroup up to ~10 nodes); large P2P systems (BitTorrent) scale well but are hard to manage | Scales with stronger/more servers |
| Security | Weak, each user manages own shares | Strong, centralised authentication |
| Backup | Distributed, hard | Centralised, easy |
| Single point of failure | No | Yes (server) unless redundant |
| Example | BitTorrent, Windows workgroup, blockchain | Web, email, file servers, Active Directory |

**Hybrid**: combines both — a central server for indexing/authentication while data flows peer-to-peer (e.g., original Napster, Skype's early design, WebRTC with a signalling server).

## Real-world example

A company has a LAN on each floor (Ethernet + WLAN), linked into a CAN across its campus. Offices in different cities connect through an ISP's MAN and a WAN (MPLS or SD-WAN over the internet). Employees authenticate to an Active Directory server (client-server), while Bluetooth headsets form PANs. The data center uses a Fibre Channel SAN for database storage.

## Advantages / Disadvantages

| Type | Advantages | Disadvantages |
|---|---|---|
| LAN | Fast, cheap, easy to manage | Limited area |
| WAN | Global reach | Expensive, slower, more security exposure |
| P2P | Cheap, no single point of failure | Weak security, hard to manage |
| Client-server | Central control, security, backups | Server cost, server is a bottleneck/SPOF |

## Key points to remember

- Order by size: PAN < LAN < CAN < MAN < WAN.
- LAN standard = IEEE 802.3 (Ethernet); WLAN = IEEE 802.11 (Wi-Fi); PAN = Bluetooth (originally IEEE 802.15.1).
- The Internet is the largest WAN (a network of networks).
- SAN provides **block-level** storage; NAS provides **file-level** storage over a LAN.
- Client-server = central control and security; P2P = decentralised, cheap, less secure.
- Hybrid = central server for lookup + direct peer data transfer.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
