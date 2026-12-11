# Tunneling

> Network Layer (OSI Layer 3) · Topic 15

## Definition

**Tunneling** is the technique of carrying one network protocol (the *passenger* protocol) inside the payload of another protocol (the *delivery* or *carrier* protocol). The original packet is wrapped (encapsulated) with a new outer header at the tunnel entry point, travels across an intermediate network that may not understand the inner protocol, and is unwrapped (decapsulated) at the tunnel exit point.

Every tunnel has three protocol roles:

| Role | Meaning | Example |
|------|---------|---------|
| Passenger protocol | The original packet being carried | IPv6, private IPv4, Ethernet frame |
| Encapsulating protocol | Adds tunnel-specific header (keys, IDs, options) | GRE, L2TP, ESP, VXLAN |
| Carrier / delivery protocol | The protocol the transit network actually routes | Public IPv4, UDP/IP |

## How it works

1. A host sends a normal packet (e.g. `10.1.1.5 -> 10.2.2.9`, a private address).
2. The packet reaches the **tunnel endpoint** (router, firewall, VPN client).
3. The endpoint **encapsulates** it: optionally encrypts it, then prepends a tunnel header and a new outer IP header (`203.0.113.1 -> 198.51.100.1`, public addresses).
4. The transit network (the Internet) routes only on the **outer header**; it never looks at the inner packet.
5. The remote endpoint receives the packet, **strips the outer headers**, optionally decrypts/authenticates, and forwards the original inner packet to its destination.
6. Return traffic goes through the same process in reverse.

Side effect: the outer headers add **overhead**, reducing the effective MTU (e.g. GRE adds 24 bytes, so a 1500-byte link carries 1476-byte inner packets). This often causes fragmentation or PMTUD problems; the fix is lowering tunnel MTU or TCP MSS clamping.

## Key concepts / types

### Tunneling protocols

| Protocol | Layer carried | Carrier | Encryption | Notes |
|----------|---------------|---------|------------|-------|
| IP-in-IP | IPv4 | IPv4 (IP protocol 4) | No | RFC 2003, 20-byte overhead, simplest |
| GRE | Any L3 (IPv4, IPv6, multicast) | IPv4 (IP protocol 47) | No | RFC 2784, 4+ byte header; carries routing protocols/multicast |
| IPsec tunnel mode | IP | ESP (IP protocol 50) / AH (51), UDP 4500 with NAT-T | Yes (ESP) | RFC 4301; whole inner IP packet encrypted, new outer IP header |
| L2TP | PPP / L2 frames | UDP 1701 | No (usually paired with IPsec = L2TP/IPsec) | RFC 2661 (v2), RFC 3931 (v3) |
| PPTP | PPP | TCP 1723 control + GRE data | MPPE (weak) | Microsoft, MS-CHAPv2 broken; considered insecure |
| SSH tunneling | TCP streams | TCP 22 | Yes | Port forwarding, SOCKS proxy |
| 6to4 | IPv6 | IPv4 (protocol 41) | No | RFC 3056; prefix 2002::/16; deprecated for anycast relays |
| Teredo | IPv6 | UDP 3544 over IPv4 | No | RFC 4380; prefix 2001::/32; works through NAT |
| 6in4 / ISATAP | IPv6 | IPv4 (protocol 41) | No | Manually configured / intra-site |
| VXLAN | Ethernet (L2) | UDP 4789 | No | RFC 7348; 24-bit VNI = ~16 million segments; 50-byte overhead |
| WireGuard / OpenVPN | IP | UDP (51820 / 1194 default) | Yes | Modern VPN tunnels |

### IPsec transport vs tunnel mode

| Aspect | Transport mode | Tunnel mode |
|--------|----------------|-------------|
| What is protected | Payload only | Entire original IP packet |
| Outer IP header | Original header kept | New header added |
| Typical use | Host-to-host | Site-to-site VPN, gateway-to-gateway |

### SSH tunneling (port forwarding)

| Type | Command | Effect |
|------|---------|--------|
| Local forwarding | `ssh -L 8080:db.internal:5432 user@bastion` | Connections to `localhost:8080` reach `db.internal:5432` via bastion |
| Remote forwarding | `ssh -R 9000:localhost:3000 user@server` | Connections to `server:9000` come back to your `localhost:3000` |
| Dynamic (SOCKS) | `ssh -D 1080 user@server` | Local SOCKS5 proxy; apps route any traffic through server |
| No shell | add `-N` (and `-f` to background) | Only forward, do not open a shell |

### Use cases

- **VPNs**: site-to-site (IPsec, GRE over IPsec) and remote access (SSL VPN, WireGuard, L2TP/IPsec).
- **IPv6 transition**: carry IPv6 over IPv4-only networks (6in4, 6to4, Teredo).
- **Overlay networks / data centres**: VXLAN, GENEVE stretch L2 segments over L3 fabrics (Kubernetes CNIs, VMware NSX).
- **Carrying non-routable traffic**: multicast or routing protocols (OSPF) over GRE.
- **Bypassing restrictions**: reaching internal services through a bastion, or evading firewalls/censorship (also abused by attackers).

## Real-world example

A company has offices in Delhi (`10.1.0.0/16`) and Mumbai (`10.2.0.0/16`). Edge routers build a **GRE over IPsec** tunnel across the Internet. A Delhi PC pinging `10.2.0.10` sends a packet with private addresses; the Delhi router wraps it in GRE, encrypts it with ESP, and adds an outer header `Delhi-public-IP -> Mumbai-public-IP`. ISPs route only the outer header. Mumbai decrypts, removes GRE and delivers the original packet. OSPF also runs across the GRE tunnel since GRE supports multicast.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Connects private networks across public infrastructure | Header overhead lowers MTU, can cause fragmentation |
| Carries protocols the transit network does not support | Extra CPU for encapsulation/encryption |
| With encryption, provides confidentiality and integrity | Harder troubleshooting (hidden inner traffic) |
| Enables overlays and IPv6 migration | Can bypass firewalls/IDS (security blind spot) |
| Cheaper than leased lines | Plain tunnels (GRE, IP-in-IP, VXLAN) offer no security |

### Security concerns

- Unencrypted tunnels (GRE, VXLAN, 6to4) can be sniffed or spoofed; combine with IPsec.
- Tunnels (SSH, DNS tunneling, ICMP tunneling, HTTP CONNECT) can **exfiltrate data** past perimeter firewalls.
- Teredo/6to4 may open IPv6 paths that bypass IPv4 firewall policies.
- PPTP is broken; do not use it.
- Mitigations: allow only approved tunnel endpoints, inspect/terminate tunnels at the firewall, DNS tunneling detection, disable unused transition tunnels.

## Key points to remember

- Tunneling = encapsulation of a passenger packet inside a carrier protocol.
- Tunneling alone is not encryption; a VPN = tunnel + encryption + authentication.
- GRE = IP protocol 47, IP-in-IP = 4, IPv6-in-IPv4 = 41, ESP = 50, AH = 51.
- L2TP uses UDP 1701, PPTP TCP 1723, Teredo UDP 3544, VXLAN UDP 4789, IKE UDP 500/4500.
- IPsec tunnel mode encrypts the whole original packet and adds a new IP header.
- SSH: `-L` local, `-R` remote, `-D` dynamic SOCKS forwarding.
- VXLAN has a 24-bit VNI (16,777,216 segments) vs 12-bit VLAN ID (4094 usable).
- Always account for MTU overhead (MSS clamping).

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
