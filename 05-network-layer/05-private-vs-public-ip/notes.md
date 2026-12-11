# Private vs Public IP Address

> Network Layer (OSI Layer 3) · Topic 5

## Definition

- A **public IP address** is globally unique and **routable on the Internet**. It is allocated through the IANA -> RIR -> ISP chain, and Internet routers carry routes to it.
- A **private IP address** comes from ranges reserved by **RFC 1918** for use inside organizations and homes. It is **not routable on the public Internet** (ISPs drop/filter it), so the same private ranges are reused in millions of networks. To reach the Internet a private host needs **NAT/PAT** or a proxy.

## RFC 1918 private ranges

| Class | Range | CIDR | Number of addresses | Typical use |
|-------|-------|------|---------------------|-------------|
| A | 10.0.0.0 – 10.255.255.255 | **10.0.0.0/8** | 16,777,216 | Large enterprises, cloud VPCs |
| B | 172.16.0.0 – 172.31.255.255 | **172.16.0.0/12** | 1,048,576 | Medium networks, Docker default bridge 172.17.0.0/16 |
| C | 192.168.0.0 – 192.168.255.255 | **192.168.0.0/16** | 65,536 | Home routers (192.168.0.x / 192.168.1.x) |

Watch out: `172.32.0.0` is **public**; only 172.16–172.31 is private.

## Other special-purpose ranges (not public, not RFC 1918)

| Range | Name | RFC | Purpose |
|-------|------|-----|---------|
| **100.64.0.0/10** | Shared Address Space (CGNAT) | RFC 6598 | Between ISP CGNAT and customer routers |
| **169.254.0.0/16** | IPv4 link-local (APIPA) | RFC 3927 | Self-assigned when DHCP fails; not routed |
| 127.0.0.0/8 | Loopback | RFC 1122 | `127.0.0.1` = localhost |
| 0.0.0.0/8 | "This network" | RFC 1122 | `0.0.0.0` as source during DHCP / bind-all |
| 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 | TEST-NET-1/2/3 | RFC 5737 | Documentation examples |
| 224.0.0.0/4 | Multicast | RFC 5771 | One-to-many |
| 240.0.0.0/4 | Reserved (former Class E) | | Not usable |
| 255.255.255.255 | Limited broadcast | | Local subnet broadcast |

IPv6 equivalents: **ULA fc00::/7** (in practice fd00::/8, RFC 4193) is like private; **fe80::/10** is link-local; **global unicast 2000::/3** is public; `::1` is loopback.

## Who assigns public IPs

```
IANA (global pool, part of ICANN functions)
  └── 5 RIRs (Regional Internet Registries)
        ARIN (North America), RIPE NCC (Europe, Middle East, Central Asia),
        APNIC (Asia-Pacific, includes India), LACNIC (Latin America), AFRINIC (Africa)
          └── LIRs / NIRs / ISPs / large organizations (e.g. IRINN in India under APNIC)
                └── Customers (static or dynamic via DHCP/PPPoE)
```

IANA exhausted its free IPv4 pool in **2011**; RIRs have since run out or ration tiny blocks. IPv4 addresses are now traded/leased.

Private addresses need **no registration**: any admin can use them.

## Comparison table

| Feature | Private IP | Public IP |
|---------|-----------|-----------|
| Scope | Local network (LAN, VPC) | Global Internet |
| Uniqueness | Unique only within the network | Globally unique |
| Routable on Internet | No | Yes |
| Assigned by | Network admin / DHCP on router | ISP from RIR allocation |
| Cost | Free | Paid (by ISP/cloud, IPv4 is scarce) |
| Ranges | 10/8, 172.16/12, 192.168/16 | Everything else not reserved |
| Internet access | Via NAT/PAT or proxy | Direct |
| Reachability from outside | Not directly (needs port forwarding/VPN) | Directly (subject to firewall) |
| Example | 192.168.1.10 | 8.8.8.8 |
| How to see it | `ipconfig` / `ip addr` | "what is my IP" site, `curl ifconfig.me` |

## How it works: private host reaching the Internet

1. Laptop `192.168.1.10` gets its private IP, gateway `192.168.1.1` and DNS from the home router via DHCP.
2. It sends a packet to `8.8.8.8` via the default gateway.
3. The router performs **PAT**: source becomes the router's public WAN IP (e.g. `49.36.x.x`) with a translated port, recorded in the NAT table.
4. The reply comes back to the public IP; the router translates it back to `192.168.1.10`.
5. With **CGNAT**, the router's WAN IP is itself `100.64.x.x`, and the ISP's CGNAT does a second translation to a real public IP (NAT444).

## Real-world example

- **Home**: router WAN = public IP from ISP (often dynamic), LAN = 192.168.1.0/24.
- **Mobile data (Jio/Airtel etc.)**: phone often gets a 100.64/10 or 10.x address behind CGNAT, plus a public IPv6.
- **AWS VPC**: EC2 has a private IP (e.g. 10.0.1.25); an Elastic/public IP is mapped 1:1 by the Internet Gateway (static NAT); private subnets use a NAT Gateway (PAT).

## Advantages / Disadvantages

| | Private IP | Public IP |
|---|---|---|
| Advantages | Free, unlimited reuse, not directly exposed, conserves IPv4 | Directly reachable, needed for servers, simpler P2P |
| Disadvantages | Needs NAT, breaks inbound/P2P, overlap problems when merging networks or using VPNs | Costly, scarce, exposed to scans/attacks |

## Key points to remember

- RFC 1918: **10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16**.
- **100.64.0.0/10** = CGNAT shared space (RFC 6598), not RFC 1918 but also not public.
- **169.254.0.0/16** = link-local/APIPA, **127.0.0.0/8** = loopback.
- Public IPs: IANA -> 5 RIRs (APNIC for India) -> ISPs -> customers.
- Private hosts reach the Internet via **NAT/PAT**; outsiders reach them only via port forwarding, VPN, or reverse proxy.
- `ipconfig` shows private IP; a "what is my IP" service shows the public IP.
- If the router's WAN IP is private or 100.64.x.x, you are behind **CGNAT** (double NAT).
- Overlapping private ranges cause problems in site-to-site VPNs and mergers; plan addressing.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
