# CIDR Notation

> Network Layer (OSI Layer 3) · Topic 18

## Definition

**CIDR (Classless Inter-Domain Routing)** is the addressing and routing scheme that replaced classful (Class A/B/C) addressing in 1993. An address block is written as **`address/prefix-length`**, e.g. `203.0.113.0/24`, where the prefix length is the number of leading network bits. Any prefix length from /0 to /32 (IPv4) or /0 to /128 (IPv6) is allowed, so blocks can be sized to actual need and contiguous blocks can be **aggregated** into one route. Current specification: **RFC 4632** (which obsoletes RFC 1519).

## Why CIDR replaced classful addressing

| Problem with classful | How CIDR fixes it |
|-----------------------|-------------------|
| Only three sizes: /8 (16.7 M hosts), /16 (65,534), /24 (254) | Any size: a company needing 1,000 hosts gets a /22 (1,022 hosts) |
| Class B exhaustion: an org with 300 hosts got a whole /16, wasting 65,000+ addresses | Right-sized allocation slows IPv4 exhaustion |
| Routing table explosion: thousands of individual Class C routes | **Route aggregation**: one prefix advertises many networks |
| Mask implied by first bits of address | Prefix length carried explicitly in routing protocols (RIPv2, OSPF, EIGRP, BGP-4) |

## How it works

1. An address is split into **prefix (network) bits** and **host bits**: `/n` means the first n bits are network.
2. The **subnet mask** has n ones followed by (32 − n) zeros.
3. **Network address** = IP AND mask. **Broadcast** = network OR wildcard (host bits all 1).
4. **Total addresses** = 2^(32 − n); **usable hosts** = 2^(32 − n) − 2 (except /31 and /32).
5. Routers store prefixes of any length and forward using **longest prefix match**.
6. ISPs allocate blocks out of their larger block, and advertise only the **aggregate** to the Internet.

## Key concepts / types

### Converting /n ↔ dotted mask ↔ wildcard

- **/n → mask**: write n ones, pad with zeros, convert each octet. /21 = `11111111.11111111.11111000.00000000` = **255.255.248.0**.
- **Mask → /n**: count the ones. Octet values with k leading ones: 128 (1), 192 (2), 224 (3), 240 (4), 248 (5), 252 (6), 254 (7), 255 (8). 255.255.255.224 = 8 + 8 + 8 + 3 = **/27**.
- **Wildcard (inverse mask)** = 255.255.255.255 − mask, used in Cisco ACLs and OSPF network statements. Mask 255.255.248.0 → wildcard **0.0.7.255**.

### CIDR table /8 to /32

| Prefix | Subnet mask | Wildcard | Total addresses | Usable hosts |
|--------|-------------|----------|-----------------|--------------|
| /8 | 255.0.0.0 | 0.255.255.255 | 16,777,216 | 16,777,214 |
| /9 | 255.128.0.0 | 0.127.255.255 | 8,388,608 | 8,388,606 |
| /10 | 255.192.0.0 | 0.63.255.255 | 4,194,304 | 4,194,302 |
| /11 | 255.224.0.0 | 0.31.255.255 | 2,097,152 | 2,097,150 |
| /12 | 255.240.0.0 | 0.15.255.255 | 1,048,576 | 1,048,574 |
| /13 | 255.248.0.0 | 0.7.255.255 | 524,288 | 524,286 |
| /14 | 255.252.0.0 | 0.3.255.255 | 262,144 | 262,142 |
| /15 | 255.254.0.0 | 0.1.255.255 | 131,072 | 131,070 |
| /16 | 255.255.0.0 | 0.0.255.255 | 65,536 | 65,534 |
| /17 | 255.255.128.0 | 0.0.127.255 | 32,768 | 32,766 |
| /18 | 255.255.192.0 | 0.0.63.255 | 16,384 | 16,382 |
| /19 | 255.255.224.0 | 0.0.31.255 | 8,192 | 8,190 |
| /20 | 255.255.240.0 | 0.0.15.255 | 4,096 | 4,094 |
| /21 | 255.255.248.0 | 0.0.7.255 | 2,048 | 2,046 |
| /22 | 255.255.252.0 | 0.0.3.255 | 1,024 | 1,022 |
| /23 | 255.255.254.0 | 0.0.1.255 | 512 | 510 |
| /24 | 255.255.255.0 | 0.0.0.255 | 256 | 254 |
| /25 | 255.255.255.128 | 0.0.0.127 | 128 | 126 |
| /26 | 255.255.255.192 | 0.0.0.63 | 64 | 62 |
| /27 | 255.255.255.224 | 0.0.0.31 | 32 | 30 |
| /28 | 255.255.255.240 | 0.0.0.15 | 16 | 14 |
| /29 | 255.255.255.248 | 0.0.0.7 | 8 | 6 |
| /30 | 255.255.255.252 | 0.0.0.3 | 4 | 2 |
| /31 | 255.255.255.254 | 0.0.0.1 | 2 | 2 (point-to-point, RFC 3021) |
| /32 | 255.255.255.255 | 0.0.0.0 | 1 | 1 (host route) |

Shortcut: each step of one bit halves the block. /24 = 256, so /22 = 1,024 and /20 = 4,096.

### Block size trick

1. Find the **interesting octet**: the octet where the mask is neither 255 nor 0 (prefix /n: octet number = ceil(n / 8)).
2. **Block size** = 256 − mask value in that octet.
3. Network = the largest multiple of the block size ≤ the address's value in that octet.
4. Broadcast = network + block size − 1 in that octet, with all later octets = 255.

### Worked example 1: 172.16.45.130/26

- /26 → mask **255.255.255.192**, wildcard 0.0.0.63. Interesting octet = 4th.
- Block size = 256 − 192 = **64** → blocks start at 0, 64, 128, 192.
- 130 lies in 128 – 191.

Binary check of the 4th octet: `130 = 10000010`, mask `11000000`, AND = `10000000` = 128.

| Item | Value |
|------|-------|
| Network address | **172.16.45.128** |
| First usable host | **172.16.45.129** |
| Last usable host | **172.16.45.190** |
| Broadcast | **172.16.45.191** |
| Usable hosts | 2^6 − 2 = **62** |

### Worked example 2: 10.20.77.9/19 (interesting octet is the 3rd)

- /19 → mask 255.255.**224**.0, block size = 256 − 224 = **32** in the 3rd octet → 0, 32, 64, 96...
- 77 lies in 64 – 95.
- Network **10.20.64.0**, first host **10.20.64.1**, last host **10.20.95.254**, broadcast **10.20.95.255**, usable hosts 2^13 − 2 = **8,190**.

### Route aggregation (supernetting)

**Can aggregate**: 10.1.4.0/24, 10.1.5.0/24, 10.1.6.0/24, 10.1.7.0/24.

| Network | 3rd octet in binary |
|---------|---------------------|
| 10.1.4.0 | 000001 **00** |
| 10.1.5.0 | 000001 **01** |
| 10.1.6.0 | 000001 **10** |
| 10.1.7.0 | 000001 **11** |

The first 6 bits of the 3rd octet are identical → common prefix = 8 + 8 + 6 = **22** bits → **10.1.4.0/22** (mask 255.255.252.0, covers 10.1.4.0 – 10.1.7.255). Four routes become one.

**Cannot aggregate into one prefix**: 10.1.2.0/24 – 10.1.5.0/24. Third octets 2 (`00000010`), 3 (`00000011`), 4 (`00000100`), 5 (`00000101`) share only 5 bits → /21 = 10.1.0.0/21, which also covers 10.1.0, .1, .6 and .7 that you may not own, so advertising it would attract traffic for addresses you do not have. The block is not aligned: a /22 must start at a multiple of 4 in the 3rd octet, and 2 is not. Correct summary: **10.1.2.0/23 + 10.1.4.0/23** (two routes).

Rules for a single aggregate: count is a power of 2, networks are contiguous, and the first network is a multiple of the aggregate block size.

### Longest prefix match (LPM)

When several routes match, the router uses the **most specific** (longest prefix) one.

| Prefix | Next hop |
|--------|----------|
| 0.0.0.0/0 | ISP (default) |
| 10.0.0.0/8 | R1 |
| 10.1.0.0/16 | R2 |
| 10.1.4.0/22 | R3 |
| 10.1.5.0/24 | R4 |
| 10.1.5.64/26 | R5 |

| Destination | Matching prefixes | Chosen | Next hop |
|-------------|-------------------|--------|----------|
| 10.1.5.70 | /0, /8, /16, /22, /24, /26 (64 – 127) | /26 | **R5** |
| 10.1.5.200 | /0, /8, /16, /22, /24 (200 is outside 64 – 127) | /24 | **R4** |
| 10.1.6.9 | /0, /8, /16, /22 (4 – 7) | /22 | **R3** |
| 10.1.200.1 | /0, /8, /16 | /16 | **R2** |
| 10.200.0.1 | /0, /8 | /8 | **R1** |
| 8.8.8.8 | /0 only | /0 | **ISP** |

LPM is what lets an ISP advertise an aggregate while a more specific route for a multihomed customer still wins. Routers implement it in hardware with tries or TCAM.

### /31 and /32

- **/31** (RFC 3021): 2 addresses, both usable, no network or broadcast address. Used on router-to-router point-to-point links, saving half the addresses compared with /30.
- **/32**: a single address. Used for loopback interfaces, host routes, router IDs, and in ACLs/security rules to match one host (e.g. `203.0.113.10/32`).
- **/0**: matches everything; `0.0.0.0/0` is the default route.

### CIDR in IPv6

| Prefix | Typical use |
|--------|-------------|
| /32 | Typical allocation from an RIR to an ISP |
| /48 | Site/organisation: 2^16 = **65,536** /64 subnets |
| /56 | Common home/small business allocation: 256 /64 subnets |
| /64 | **Standard single LAN subnet**; required for SLAAC (64-bit interface ID) |
| /127 | Point-to-point router links (RFC 6164) |
| /128 | Single host / loopback |

IPv6 has no broadcast, so there is no "minus 2". Example: `2001:db8:abcd::/48` gives subnets `2001:db8:abcd:0000::/64` to `2001:db8:abcd:ffff::/64`.

### CIDR in cloud networking

- **AWS VPC**: IPv4 CIDR between **/16** (65,536 addresses) and **/28** (16). Subnets are carved from it, e.g. VPC `10.0.0.0/16` with subnets `10.0.1.0/24` (public, AZ-a) and `10.0.2.0/24` (private, AZ-a).
- AWS reserves **5 addresses** per subnet (network, VPC router +1, DNS +2, future use +3, broadcast/last), so a /24 has 256 − 5 = **251** usable and a /28 has **11**.
- VPCs that will be peered or connected by Transit Gateway/VPN **must not have overlapping CIDRs**; plan non-overlapping ranges (e.g. 10.0.0.0/16, 10.1.0.0/16...).
- **Security groups / NACLs** use CIDR sources: `0.0.0.0/0` = any IPv4 address, `::/0` = any IPv6, `203.0.113.10/32` = one IP, `10.0.0.0/16` = the whole VPC. Opening SSH (22) or RDP (3389) to `0.0.0.0/0` is a classic security finding.
- Route tables: `0.0.0.0/0 → igw-...` (public subnet) or `0.0.0.0/0 → nat-...` (private subnet); the local VPC CIDR route always wins by longest prefix match.

## Real-world example

An ISP owns `198.51.100.0/22` and assigns `198.51.100.0/24`, `198.51.101.0/25`, `198.51.101.128/25` and `198.51.102.0/23` to four customers. To the rest of the Internet it advertises only `198.51.100.0/22` in BGP: one route instead of four. Global BGP tables stay manageable (roughly a million IPv4 prefixes today) only because of this aggregation; many providers filter prefixes longer than /24.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Efficient address allocation, slowed IPv4 exhaustion | More complex mental arithmetic than classes |
| Smaller routing tables via aggregation | Aggregation breaks when customers change ISPs with their blocks (more specific routes leak) |
| Flexible subnet sizes (VLSM) | Routers need longest prefix match lookups (TCAM cost) |
| Works identically for IPv6 | Misconfigured prefix lengths cause overlaps or black holes |

## Key points to remember

- `/n` = number of network bits; total addresses = 2^(32 − n); usable = total − 2 (except /31 = 2, /32 = 1).
- Wildcard = 255.255.255.255 − mask.
- Block size = 256 − mask value in the interesting octet; network = multiple of block size.
- 172.16.45.130/26 → network .128, hosts .129 – .190, broadcast .191.
- Aggregate only power-of-2, contiguous, aligned blocks: 10.1.4.0 – 10.1.7.0/24 → 10.1.4.0/22.
- Routers choose the **longest prefix match**; `0.0.0.0/0` is the least specific (default).
- IPv6: /48 site, /64 LAN, /128 host. AWS VPC: /16 – /28, 5 reserved IPs per subnet.

Related: [Subnet Mask and Subnetting](../04-subnet-mask-and-subnetting/notes.md) · [Classes of IP Addressing](../03-classes-of-ip-addressing/notes.md) · [Private vs Public IP](../05-private-vs-public-ip/notes.md) · [IPv4 vs IPv6](../02-ipv4-vs-ipv6/notes.md) · [Link State Routing](../16-link-state-routing/notes.md)

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
