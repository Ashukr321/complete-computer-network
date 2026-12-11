# Subnet Mask and Subnetting

> Network Layer (OSI Layer 3) · Topic 4

## Definition

A **subnet mask** is a 32-bit value that marks which bits of an IPv4 address are the **network (prefix) part** (1s) and which are the **host part** (0s). **Subnetting** is borrowing bits from the host part to divide one network into multiple smaller networks (subnets), improving address efficiency, security segmentation and broadcast control.

## How it works

1. Write address and mask in binary.
2. Bitwise **AND** them: result = **network ID**.
3. Set all host bits to 1: **broadcast address**.
4. Usable host range = network ID + 1 to broadcast − 1.
5. To subnet, borrow `n` host bits: you get `2^n` subnets, each with `2^h − 2` hosts (`h` = remaining host bits).
6. **Block size** (increment) = 256 − value of mask octet where the split happens.

### AND example

```text
IP      192.168.1.130   11000000.10101000.00000001.10000010
Mask    255.255.255.192 11111111.11111111.11111111.11000000
AND  -> 192.168.1.128   11000000.10101000.00000001.10000000  (network ID)
```

## Key concepts / types

### CIDR notation

`/n` = number of 1-bits in the mask. `192.168.1.0/26` means mask 255.255.255.192.

| CIDR | Mask | Block size | Usable hosts |
|------|------|------------|--------------|
| /8 | 255.0.0.0 | – | 16,777,214 |
| /16 | 255.255.0.0 | – | 65,534 |
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 6 |
| /30 | 255.255.255.252 | 4 | 2 (point-to-point links) |
| /31 | 255.255.255.254 | 2 | 2 (P2P only, RFC 3021) |
| /32 | 255.255.255.255 | 1 | 1 host route |

### Formulas

- Number of subnets = `2^n` (n = borrowed bits).
- Hosts per subnet = `2^h − 2` (h = host bits remaining).
- Total addresses in a /p = `2^(32 − p)`.
- Block size = `256 − mask octet` = `2^(host bits in that octet)`.

(Older Cisco texts used `2^n − 2` subnets to exclude subnet-zero and all-ones subnet; modern practice with `ip subnet-zero` uses `2^n`.)

### Worked example: 192.168.1.0/24 into 4 subnets

Need 4 subnets → borrow n = 2 bits (2^2 = 4) → new prefix /26, mask 255.255.255.192, block size 64, hosts per subnet 2^6 − 2 = 62.

| Subnet | Network ID | First host | Last host | Broadcast |
|--------|-----------|------------|-----------|-----------|
| 1 | 192.168.1.0/26 | 192.168.1.1 | 192.168.1.62 | 192.168.1.63 |
| 2 | 192.168.1.64/26 | 192.168.1.65 | 192.168.1.126 | 192.168.1.127 |
| 3 | 192.168.1.128/26 | 192.168.1.129 | 192.168.1.190 | 192.168.1.191 |
| 4 | 192.168.1.192/26 | 192.168.1.193 | 192.168.1.254 | 192.168.1.255 |

### Quick question type: which subnet is 172.16.45.200/20 in?

/20 → mask 255.255.240.0 → split in 3rd octet, block size 256 − 240 = 16. 45 lies in 32–47. Network **172.16.32.0**, broadcast **172.16.47.255**, hosts 172.16.32.1 – 172.16.47.254 (4,094 hosts).

### VLSM (Variable Length Subnet Masking)

Using **different prefix lengths** within the same major network to fit each subnet's size. Allocate **largest first** to avoid overlap.

Example: 192.168.10.0/24 for LAN A 100 hosts, LAN B 50, LAN C 20, two P2P WAN links.

| Need | Hosts needed | Prefix | Subnet | Range | Broadcast |
|------|--------------|--------|--------|-------|-----------|
| LAN A | 100 | /25 (126) | 192.168.10.0/25 | .1 – .126 | .127 |
| LAN B | 50 | /26 (62) | 192.168.10.128/26 | .129 – .190 | .191 |
| LAN C | 20 | /27 (30) | 192.168.10.192/27 | .193 – .222 | .223 |
| WAN 1 | 2 | /30 (2) | 192.168.10.224/30 | .225 – .226 | .227 |
| WAN 2 | 2 | /30 (2) | 192.168.10.228/30 | .229 – .230 | .231 |

Remaining 192.168.10.232 – .255 is free for future use. Requires classless routing protocols (OSPF, EIGRP, RIPv2, BGP).

### Supernetting (route aggregation / summarisation)

Combining contiguous networks into one shorter prefix to reduce routing table size.

Example: 192.168.0.0/24, 192.168.1.0/24, 192.168.2.0/24, 192.168.3.0/24. Third octets 0–3 = `000000 00` … `000000 11`: first 22 bits common → **192.168.0.0/22**. Rules: networks must be contiguous, count a power of 2, and the first network aligned on the block boundary.

## Real-world example

AWS VPC `10.0.0.0/16` split into `/24` subnets per AZ (public 10.0.1.0/24, private 10.0.2.0/24...). AWS reserves 5 addresses per subnet (network, VPC router, DNS, future, broadcast), so a /24 gives 251 usable IPs, a practical twist on the 2^h − 2 rule.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Efficient address use | Each subnet loses 2 addresses (network, broadcast) |
| Smaller broadcast domains | Inter-subnet traffic needs a router/L3 switch |
| Security segmentation with ACLs | More complex design and documentation |
| Aggregation shrinks routing tables | Poor planning causes overlap or renumbering |

## Key points to remember

- Network ID = IP AND mask. Broadcast = host bits all 1.
- Subnets `2^n`, hosts `2^h − 2`, block size `256 − mask octet`.
- /30 for P2P links (2 hosts), /31 allowed for P2P (RFC 3021).
- VLSM: largest subnet first, needs classless routing.
- Supernetting: contiguous, power-of-2, aligned networks into a shorter prefix.
- Memorise mask octet values: 128, 192, 224, 240, 248, 252, 254, 255.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
