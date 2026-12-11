# Classes of IP Addressing

> Network Layer (OSI Layer 3) · Topic 3

## Definition

**Classful addressing** was the original IPv4 addressing scheme (RFC 791, 1981) that divided the 32-bit address space into five fixed classes, **A, B, C, D and E**. The class of an address is determined by its **leading bits**, and the class implicitly fixes how many bits identify the **network** and how many identify the **host**. Classful addressing was replaced by **CIDR** (Classless Inter-Domain Routing, RFC 1519 in 1993, now RFC 4632).

## How it works

1. Read the first octet (or first bits) of the address.
2. Match the leading bits to a class: `0` = A, `10` = B, `110` = C, `1110` = D, `1111` = E.
3. The class gives a fixed network/host split (8/24, 16/16, 24/8).
4. Routers in the classful era used this implied mask; routing protocols like RIPv1 did not even carry a mask.
5. Network ID = address with host bits zero; broadcast = host bits all ones.

## Key concepts / types

### Class table

| Class | Leading bits | First octet range | Default mask | Network/host bits | No. of networks | Usable hosts per network | Use |
|-------|--------------|-------------------|--------------|-------------------|-----------------|--------------------------|-----|
| A | 0 | 0 – 127 (1–126 usable) | 255.0.0.0 (/8) | 8 / 24 | 2^7 = 128 (126 usable) | 2^24 − 2 = 16,777,214 | Very large networks |
| B | 10 | 128 – 191 | 255.255.0.0 (/16) | 16 / 16 | 2^14 = 16,384 | 2^16 − 2 = 65,534 | Medium/large |
| C | 110 | 192 – 223 | 255.255.255.0 (/24) | 24 / 8 | 2^21 = 2,097,152 | 2^8 − 2 = 254 | Small networks |
| D | 1110 | 224 – 239 | None | n/a | n/a | n/a | Multicast |
| E | 1111 | 240 – 255 | None | n/a | n/a | n/a | Experimental/reserved |

Why "−2" hosts: the all-zeros host part is the network ID and the all-ones host part is the directed broadcast.

Class A: 0.x.x.x is reserved ("this network") and 127.x.x.x is loopback, hence 126 usable networks.

### Address share of the 2^32 space

| Class | Fraction of all addresses |
|-------|---------------------------|
| A | 50% |
| B | 25% |
| C | 12.5% |
| D | 6.25% |
| E | 6.25% |

### Private addresses (RFC 1918)

| Class | Private range | CIDR |
|-------|---------------|------|
| A | 10.0.0.0 – 10.255.255.255 | 10.0.0.0/8 |
| B | 172.16.0.0 – 172.31.255.255 | 172.16.0.0/12 |
| C | 192.168.0.0 – 192.168.255.255 | 192.168.0.0/16 |

### Other reserved / special addresses

| Address | Meaning |
|---------|---------|
| 0.0.0.0/8 | "This network"; 0.0.0.0 = this host / unspecified |
| 127.0.0.0/8 | Loopback |
| 169.254.0.0/16 | Link-local (APIPA, when DHCP fails) |
| 100.64.0.0/10 | Carrier-grade NAT shared space (RFC 6598) |
| 224.0.0.0/4 | Multicast (class D), e.g. 224.0.0.5 OSPF, 224.0.0.9 RIPv2 |
| 240.0.0.0/4 | Reserved (class E) |
| 255.255.255.255 | Limited broadcast |
| 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 | Documentation (TEST-NET, RFC 5737) |

### Why classful was replaced by CIDR

- **Address waste**: a company with 2,000 hosts got a class B (65,534 hosts), wasting ~97%; a class C (254) was too small. No middle ground.
- **Class B exhaustion**: by the early 1990s class B blocks were running out.
- **Routing table explosion**: giving many class C blocks instead of one B meant many routing entries.
- **CIDR** (RFC 4632) uses any prefix length (`/22`, `/27`), allowing right-sized allocations (VLSM) and **route aggregation/supernetting** (e.g. four /24s advertised as one /22).
- Classes remain useful only for terminology (e.g. "class C-sized /24") and exams.

## Real-world example

Identify the class of `172.20.15.4`: first octet 172 → binary `10101100` → leading bits `10` → **Class B**, default mask 255.255.0.0, network ID 172.20.0.0, broadcast 172.20.255.255. It is also an RFC 1918 private address (172.16/12). Today it would be written with an explicit prefix, such as `172.20.15.4/24`, regardless of class.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Simple: mask implied by first octet | Huge waste of addresses |
| Easy routing lookups in early routers | Only three network sizes |
| No need to carry mask in routing updates | Accelerated IPv4 exhaustion |
| | Large routing tables, no aggregation |

## Key points to remember

- Leading bits: A `0`, B `10`, C `110`, D `1110`, E `1111`.
- Ranges: A 1–126, B 128–191, C 192–223, D 224–239, E 240–255 (127 loopback).
- Default masks: /8, /16, /24. D and E have no mask.
- Hosts: 2^h − 2. Networks: A 126, B 16,384, C 2,097,152.
- Private: 10/8, 172.16/12, 192.168/16.
- Classful is obsolete; CIDR (1993) uses variable prefixes and aggregation.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
