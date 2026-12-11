# IPv4 vs IPv6

> Network Layer (OSI Layer 3) · Topic 2

## Definition

- **IPv4** (RFC 791, 1981): the 4th version of the Internet Protocol, using **32-bit** addresses (~4.3 billion), written in dotted decimal, e.g. `192.168.1.10`.
- **IPv6** (RFC 8200, originally RFC 2460): the successor, using **128-bit** addresses (~3.4 × 10^38), written in colon-separated hexadecimal, e.g. `2001:db8:85a3::8a2e:370:7334`. Designed to solve address exhaustion and simplify the header.

Both are Layer 3 (network layer), connectionless, best-effort protocols.

## Why IPv6

- IPv4 exhaustion (IANA pool ran out in 2011); NAT is a workaround that breaks end-to-end connectivity.
- Simpler fixed-size header for faster processing.
- Built-in autoconfiguration (SLAAC), better multicast, mandatory support for IPsec in the original spec, extension headers for options.

## Addressing and notation

| | IPv4 | IPv6 |
|---|---|---|
| Size | 32 bits (4 bytes) | 128 bits (16 bytes) |
| Notation | Dotted decimal: `203.0.113.5` | 8 groups of 4 hex digits: `2001:0db8:0000:0000:0000:ff00:0042:8329` |
| Compression | None | Drop leading zeros in a group; replace **one** run of all-zero groups with `::` -> `2001:db8::ff00:42:8329` |
| Prefix | Subnet mask or CIDR `/24` | CIDR prefix only, LAN typically `/64` |
| Loopback | `127.0.0.1` | `::1` |
| Unspecified | `0.0.0.0` | `::` |
| Private / local | RFC 1918 (10/8, 172.16/12, 192.168/16) | ULA `fc00::/7` |
| Link-local | `169.254.0.0/16` (only when DHCP fails) | `fe80::/10`, **always** present on every interface |
| Global | Public ranges | Global unicast `2000::/3` |
| Multicast | `224.0.0.0/4` | `ff00::/8` |
| Broadcast | Yes (`255.255.255.255`, subnet broadcast) | **None**, replaced by multicast (e.g. all-nodes `ff02::1`) |
| Documentation | `192.0.2.0/24` etc. | `2001:db8::/32` |
| In URL | `http://192.0.2.1:8080` | `http://[2001:db8::1]:8080` |

### IPv6 address types

| Type | Meaning |
|------|---------|
| Unicast | One interface (global, ULA, link-local) |
| Multicast | Group of interfaces (`ff02::1` all nodes, `ff02::2` all routers, solicited-node `ff02::1:ffXX:XXXX`) |
| Anycast | Nearest of a group (uses unicast addresses) |

## Header comparison

| Field / feature | IPv4 | IPv6 |
|-----------------|------|------|
| Header size | **20–60 bytes** (variable, IHL field) | **40 bytes fixed** |
| Number of fields | 12-13 + options | 8 |
| Version | 4 | 6 |
| Type of service | ToS / DSCP + ECN | Traffic Class |
| Flow identification | None | **Flow Label** (20 bits) |
| Length | Total Length (header + data) | Payload Length (excludes 40-byte header) |
| Fragmentation fields | Identification, Flags (DF/MF), Fragment Offset | Removed; Fragment **extension header** if needed |
| TTL | Time To Live | **Hop Limit** |
| Upper protocol | Protocol | **Next Header** (also chains extension headers) |
| Header checksum | Yes, recomputed every hop | **Removed** (L2 and L4 have checksums) |
| Options | Options field (rarely used, slow path) | Extension headers (Hop-by-Hop, Routing, Fragment, Destination, AH, ESP) |
| Addresses | 32-bit src/dst | 128-bit src/dst |

## Key differences

### Fragmentation

| IPv4 | IPv6 |
|------|------|
| Sender **and routers** can fragment (unless DF bit set) | **Only the source** fragments, using the Fragment extension header |
| Minimum MTU 68 bytes (hosts must accept 576-byte datagrams) | Minimum link MTU **1280 bytes** |
| PMTUD optional (uses ICMP "fragmentation needed") | Routers drop too-big packets and send **ICMPv6 Packet Too Big**; PMTUD is essential, so blocking ICMPv6 breaks things |

### Address configuration

| IPv4 | IPv6 |
|------|------|
| Manual or **DHCP** | Manual, **SLAAC**, **DHCPv6** (stateful/stateless), or both |
| ARP for MAC resolution | **NDP** (ICMPv6 NS/NA) |
| Duplicate detection via ARP probe | **DAD** (Duplicate Address Detection) built in |

**SLAAC (Stateless Address Autoconfiguration, RFC 4862)**:
1. Host creates a link-local address `fe80::/64` + interface ID (from EUI-64 of the MAC, or random per RFC 7217/8981 privacy).
2. Runs DAD with a Neighbor Solicitation.
3. Sends **Router Solicitation** to `ff02::2`.
4. Router replies with **Router Advertisement** containing the /64 prefix, gateway (router's link-local), flags (M/O bits tell whether to use DHCPv6).
5. Host forms its global address = prefix + interface ID. No server holds state.

EUI-64: split the 48-bit MAC, insert `FFFE` in the middle, flip the 7th bit (U/L). `00:1A:2B:3C:4D:5E` -> `021a:2bff:fe3c:4d5e`.

### Security (IPsec)

IPsec (AH and ESP) was **mandatory to implement** in the original IPv6 spec (RFC 4294) and is available as extension headers; RFC 6434 relaxed it to "should". In IPv4 it is an optional add-on. Either way, it must be configured to be used; IPv6 is not automatically encrypted.

### Other

| Feature | IPv4 | IPv6 |
|---------|------|------|
| NAT | Common (needed) | Not needed (NPTv6/NAT66 exist but discouraged) |
| QoS | DSCP | Traffic Class + Flow Label |
| DNS record | A | AAAA |
| Reverse DNS | `in-addr.arpa` | `ip6.arpa` (nibble format) |
| ICMP | ICMPv4 | ICMPv6 (includes NDP, MLD) |
| Routing protocols | RIPv2, OSPFv2, EIGRP, BGP | RIPng, OSPFv3, EIGRP for IPv6, MP-BGP |

## Transition mechanisms

| Mechanism | How | Example |
|-----------|-----|---------|
| **Dual stack** | Hosts/routers run IPv4 and IPv6 together; prefer IPv6 (Happy Eyeballs, RFC 8305) | Most ISPs and OSes today |
| **Tunneling** | Encapsulate IPv6 inside IPv4 (protocol 41) to cross IPv4-only networks | 6in4, 6to4 (deprecated), 6rd, Teredo (UDP, deprecated), GRE |
| **Translation** | Convert between IPv6 and IPv4 headers | **NAT64** + **DNS64** (IPv6-only clients reach IPv4 servers via prefix `64:ff9b::/96`), 464XLAT on mobile |
| IPv4 over IPv6 | IPv4 carried across IPv6-only ISP core | DS-Lite, MAP-E/MAP-T |

## Real-world example

On a phone with Jio/T-Mobile, `ipconfig`/settings may show a global IPv6 address like `2409:40c0:...` and an IPv4 behind CGNAT. Google, Facebook and YouTube are reached over IPv6 directly, while IPv4-only sites go through 464XLAT/NAT64. Check with:

```
ipconfig                       # Windows: IPv6 and link-local fe80:: addresses
ip -6 addr ; ip -6 route       # Linux
ping -6 google.com
nslookup -type=AAAA google.com
```

## Advantages / Disadvantages of IPv6

| Advantages | Disadvantages |
|------------|---------------|
| Practically unlimited addresses, end-to-end without NAT | Not backward compatible with IPv4, transition needed |
| Simpler fixed header, no checksum, faster forwarding | Long addresses are hard to read/type |
| SLAAC autoconfiguration, no broadcast storms | Dual stack doubles config, ACLs and troubleshooting |
| Better multicast, Flow Label, extension headers | Some legacy devices/apps unsupported; staff skills gap |
| No ARP spoofing (but NDP spoofing exists, needs RA Guard) | Hosts directly addressable: firewall policy must be right |

## Key points to remember

- IPv4 = 32-bit dotted decimal; IPv6 = 128-bit hex with `::` compression (only once).
- IPv4 header 20–60 B with checksum; IPv6 header **40 B fixed**, no checksum, Flow Label, Next Header, Hop Limit.
- IPv6 has **no broadcast**: uses multicast and anycast.
- IPv6 fragmentation only at **source**; min MTU **1280**; don't block ICMPv6.
- ARP -> **NDP**; DHCP -> **SLAAC** and/or DHCPv6; link-local `fe80::/10` always present.
- IPsec: originally mandatory-to-implement in IPv6, optional in IPv4.
- Transition: **dual stack**, **tunneling** (6in4, 6rd, Teredo), **translation** (NAT64/DNS64, 464XLAT).
- DNS: A vs AAAA; loopback `127.0.0.1` vs `::1`; LAN prefix `/64`.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
