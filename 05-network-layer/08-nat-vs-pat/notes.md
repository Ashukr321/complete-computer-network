# NAT vs PAT

> Network Layer (OSI Layer 3) · Topic 8

## Definition

**NAT (Network Address Translation)** rewrites the IP addresses (and often ports) in packet headers as they pass through a router or firewall, typically mapping **private** inside addresses to **public** outside addresses. Described in **RFC 3022** (Traditional NAT) and RFC 2663 (terminology).

**PAT (Port Address Translation)**, also called **NAT overload** or **NAPT**, is a form of NAT where **many** inside hosts share **one** (or a few) public IP addresses, distinguished by **translating source port numbers**. It is what every home router does.

## Why NAT exists

- **IPv4 exhaustion**: only ~4.3 billion addresses; RFC 1918 private addresses + NAT let millions of devices hide behind few public IPs.
- **Hides internal topology** (side-effect, not a real security control; the firewall does the real filtering).
- Lets you change ISPs without renumbering the LAN.

## Cisco terminology

| Term | Meaning | Example |
|------|---------|---------|
| **Inside local** | Real (private) IP of inside host | 192.168.1.10 |
| **Inside global** | Public IP representing the inside host | 203.0.113.5 |
| **Outside global** | Real IP of the outside host | 142.250.183.14 |
| **Outside local** | Outside host's IP as seen from inside (usually same as outside global) | 142.250.183.14 |

## Types of NAT

### 1. Static NAT (one-to-one, permanent)

One private IP always maps to one public IP. Works both directions, so outside hosts can initiate connections. Used for servers that must be reachable.

| Inside local | Inside global |
|--------------|---------------|
| 192.168.1.10 | 203.0.113.10 |
| 192.168.1.11 | 203.0.113.11 |

```
ip nat inside source static 192.168.1.10 203.0.113.10
```

### 2. Dynamic NAT (many-to-many from a pool, one-to-one at a time)

Inside hosts get a public IP from a **pool** on a first-come basis. Mapping is temporary. If the pool is exhausted, new hosts cannot get out.

| Inside local | Inside global (from pool .20–.22) |
|--------------|-----------------------------------|
| 192.168.1.10 | 203.0.113.20 |
| 192.168.1.15 | 203.0.113.21 |
| 192.168.1.30 | (waits/dropped if pool full) |

```
ip nat pool PUB 203.0.113.20 203.0.113.22 netmask 255.255.255.0
access-list 1 permit 192.168.1.0 0.0.0.255
ip nat inside source list 1 pool PUB
```

### 3. PAT / NAT overload (many-to-one)

All inside hosts share one public IP; the router keeps a translation table keyed on **IP + port** (and protocol). If two hosts use the same source port, the router changes one of them.

| Proto | Inside local | Inside global | Outside global |
|-------|--------------|---------------|----------------|
| TCP | 192.168.1.10:51000 | 203.0.113.5:51000 | 142.250.183.14:443 |
| TCP | 192.168.1.15:51000 | 203.0.113.5:**51001** | 142.250.183.14:443 |
| UDP | 192.168.1.20:40000 | 203.0.113.5:40000 | 8.8.8.8:53 |

```
ip nat inside source list 1 interface GigabitEthernet0/1 overload
show ip nat translations
```

Theoretical limit: ~64K concurrent mappings per public IP per protocol (per destination it can be more with endpoint-dependent mapping).

## How PAT works (step-by-step)

1. Host `192.168.1.10:51000` sends a packet to `142.250.183.14:443`.
2. Router (inside -> outside) rewrites the source to `203.0.113.5:51000` (or a free port), recalculates IP and TCP/UDP checksums, records the mapping.
3. Server replies to `203.0.113.5:51000`.
4. Router looks up the table, rewrites destination back to `192.168.1.10:51000`, forwards inside.
5. Entry times out after inactivity (e.g. TCP 24 h established / UDP 30–300 s depending on device).
6. Unsolicited inbound packets that match no entry are dropped.

## Comparison table

| Feature | Static NAT | Dynamic NAT | PAT (Overload) |
|---------|-----------|-------------|----------------|
| Mapping | 1 private : 1 public, fixed | 1 : 1 from pool, temporary | Many : 1 using ports |
| Public IPs needed | One per host | Pool (fewer than hosts) | One (or few) |
| Translates ports | No | No | Yes |
| Inbound connections | Yes | Not reliably | No (unless port forwarding) |
| Config effort | Manual per host | Pool + ACL | ACL + `overload` |
| Use case | Public servers | Rare today | Homes, offices, mobile networks |

## Port forwarding (static PAT / DNAT)

To reach an inside server through a PAT public IP, create a **static port mapping**: outside `203.0.113.5:8080` -> inside `192.168.1.50:80`. Home routers call this "port forwarding"; Linux iptables calls it **DNAT**; outbound translation is **SNAT/MASQUERADE**.

```
ip nat inside source static tcp 192.168.1.50 80 203.0.113.5 8080
iptables -t nat -A PREROUTING -p tcp --dport 8080 -j DNAT --to 192.168.1.50:80
iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE
```

## NAT traversal issues

| Problem | Why | Solutions |
|---------|-----|-----------|
| Inbound / peer-to-peer connections fail | No mapping exists for unsolicited inbound traffic | Port forwarding, **UPnP IGD / NAT-PMP / PCP**, relay servers |
| VoIP/WebRTC media | Peers don't know their public address | **STUN** (discover public IP:port), **TURN** (relay), **ICE** (try all candidates) |
| Protocols that embed IPs in payload (FTP active, SIP, H.323) | Header rewritten but payload isn't | **ALG** (Application Layer Gateway), passive FTP |
| IPsec ESP / AH | ESP has no ports; AH authenticates IP header | **NAT-T**: encapsulate ESP in UDP 4500 |
| Symmetric NAT | New mapping per destination, hole punching fails | TURN relay |
| CGNAT (double NAT) | User has no public IP at all | IPv6, ISP static IP |
| Logging / abuse tracing | Many users share one IP | Log IP + port + timestamp |

**UDP hole punching**: both peers send to each other's public mapping (learned via a STUN server) at the same time so each NAT creates an outbound mapping that lets the other's packets in.

## Real-world example

Home network: laptop, phone and TV (192.168.0.x) all browse via the router's single ISP address using PAT. To host a Minecraft server you forward TCP 25565 to the PC. If the ISP uses CGNAT (router WAN shows 100.64.x.x), port forwarding won't work because there is a second NAT at the ISP.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Conserves IPv4 addresses | Breaks end-to-end principle |
| Hides internal addressing | Breaks/complicates P2P, VoIP, IPsec, gaming |
| Easy ISP change | Extra latency/CPU, state table limits |
| Some protection against unsolicited inbound | Harder logging/troubleshooting |

## Key points to remember

- NAT changes IP addresses; **PAT changes IP + port** so many hosts share one IP.
- **Static** = 1:1 permanent (servers), **Dynamic** = 1:1 from pool, **PAT/overload** = many:1.
- Cisco terms: inside local, inside global, outside local, outside global.
- Commands: `ip nat inside` / `ip nat outside` on interfaces, `... overload`, `show ip nat translations`, `clear ip nat translation *`.
- Port forwarding = static PAT = DNAT; masquerade = SNAT with the interface IP.
- NAT is not a firewall, but PAT drops unsolicited inbound by nature.
- Traversal: STUN/TURN/ICE, UPnP/PCP, ALGs, IPsec NAT-T on UDP 4500.
- IPv6 removes the need for NAT for address conservation.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
