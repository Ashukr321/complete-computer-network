# Data Propagation and Its Types

> Network Fundamentals · Topic 8

## Definition

**Data propagation** is how data travels from a source to one or more destinations across a network. For interviews this topic covers four related ideas:

1. **Delays** a packet experiences on its way (propagation, transmission, queuing, processing).
2. **Delivery types** — who receives it: unicast, broadcast, multicast, anycast.
3. **Transmission modes** — direction of flow: simplex, half-duplex, full-duplex.
4. **Wave propagation modes** for wireless signals: ground, sky, line-of-sight.

## How it works

At every hop (host or router), a packet:

1. Is **processed** — header checked, checksum verified, forwarding table lookup (`d_proc`, microseconds).
2. Waits in an output **queue** behind other packets (`d_queue`, 0 to milliseconds, depends on load).
3. Is **transmitted** — all bits pushed onto the link (`d_trans = L / R`).
4. **Propagates** — each bit travels through the medium to the next node (`d_prop = d / s`).

`d_nodal = d_proc + d_queue + d_trans + d_prop`

Over N links (N−1 routers) with no queuing: `d_end-to-end = N × (d_proc + d_trans + d_prop)`.

## Key concepts / types

### (a) Types of delay

| Delay | Formula | Depends on | Typical value |
|-------|---------|------------|---------------|
| Processing | – | Router CPU/ASIC, header checks | µs |
| Queuing | – | Traffic intensity `La/R` | 0 to ms; grows sharply as La/R -> 1 |
| Transmission | `L / R` | Packet size L (bits), link rate R (bps) | 1500 B on 1 Gbps = 12 µs |
| Propagation | `d / s` | Distance d, signal speed s (~2×10^8 m/s copper/fibre, 3×10^8 m/s free space) | 1000 km fibre = 5 ms |

**Transmission vs propagation**: transmission is the time to push the bits out of the interface (like cars passing a toll booth); propagation is the time for one bit to cross the wire (driving to the next booth). A fast link reduces transmission delay; only shorter distance reduces propagation delay.

**Traffic intensity** `I = L·a / R` (a = packets/s). If I > 1, the queue grows without bound and packets are dropped; as I -> 1, queuing delay rises steeply.

**Bandwidth-delay product** `R × d_prop` = bits "in the pipe".

### Worked example

Send a 1500-byte packet over a 10 Mbps link 2,000 km long (fibre, s = 2×10^8 m/s). Processing = 20 µs, queuing = 2 ms.

| Component | Calculation | Value |
|-----------|-------------|-------|
| Transmission | 12,000 bits / 10×10^6 bps | 1.2 ms |
| Propagation | 2×10^6 m / 2×10^8 m/s | 10 ms |
| Processing | given | 0.02 ms |
| Queuing | given | 2 ms |
| **Total** | | **13.22 ms** |

Path of 3 such links (2 routers), no queuing: 3 × (0.02 + 1.2 + 10) = **33.66 ms**.

### (b) Delivery (propagation) types

| Type | Relationship | IPv4 example | IPv6 | Use cases |
|------|--------------|--------------|------|-----------|
| Unicast | One-to-one | 192.168.1.10 | 2001:db8::10 | Web, SSH, most traffic |
| Broadcast | One-to-all in a network | 255.255.255.255 / 192.168.1.255 | Not supported (uses multicast) | ARP, DHCP Discover |
| Multicast | One-to-group (subscribers) | 224.0.0.0/4 (Class D) | FF00::/8 | IPTV, OSPF (224.0.0.5/6), RIPv2 (224.0.0.9), streaming |
| Anycast | One-to-nearest of a group sharing one address | Same IP announced via BGP from many sites | Native support | DNS root servers, CDNs, 1.1.1.1 / 8.8.8.8 |

**Broadcast types**

| Limited broadcast | Directed broadcast |
|-------------------|--------------------|
| `255.255.255.255` | Host bits all 1s of a specific network, e.g. `192.168.10.255` for 192.168.10.0/24 |
| Only within the local network; routers never forward | Sent from another network, routed to the target subnet, then broadcast there |
| Used by DHCP clients without an IP | Disabled by default on routers (`no ip directed-broadcast`) due to Smurf attacks |

Multicast group membership is managed by **IGMP** (IPv4) / **MLD** (IPv6); routers use **PIM** to build distribution trees. Layer 2 broadcast MAC is `FF:FF:FF:FF:FF:FF`; IPv4 multicast MAC starts `01:00:5E`.

### (c) Transmission modes

| Mode | Direction | Simultaneous both ways? | Examples |
|------|-----------|-------------------------|----------|
| Simplex | One way only | No | Keyboard -> computer, TV/radio broadcast, sensor to display |
| Half-duplex | Both ways, alternately | No | Walkie-talkie, Ethernet hub (CSMA/CD), classic Wi-Fi channel |
| Full-duplex | Both ways at once | Yes | Telephone, switched Ethernet, fibre pairs |

Full-duplex doubles aggregate capacity (e.g. 1 Gbps each direction) and removes collisions.

### (d) Wireless wave propagation modes

| Mode | Frequency band | How | Range | Examples |
|------|----------------|-----|-------|----------|
| Ground wave | Below ~2 MHz (VLF, LF, MF) | Follows the Earth's curvature | Hundreds of km | AM radio, maritime, navigation |
| Sky wave (ionospheric) | ~2–30 MHz (HF) | Reflects off the ionosphere and back to Earth (multiple hops) | Thousands of km | Shortwave radio, amateur radio |
| Line-of-sight (space wave) | Above ~30 MHz (VHF, UHF, microwave) | Straight line, antennas must see each other (or via satellite) | Limited by horizon unless relayed | FM, TV, cellular, Wi-Fi, microwave links, satellite |

## Real-world example

A video call from Delhi to New York (~12,000 km of fibre, often more by cable route): propagation alone ≈ 60 ms one way, so RTT ≥ 120 ms no matter how much bandwidth you buy. Meanwhile the call is unicast; a company all-hands IPTV stream inside the LAN uses multicast; DNS queries to 8.8.8.8 are answered by the nearest anycast instance.

## Key points to remember

- `d_nodal = d_proc + d_queue + d_trans + d_prop`.
- Transmission `L/R` (packet size, bandwidth); propagation `d/s` (distance, medium speed ~2×10^8 m/s).
- Queuing explodes as traffic intensity `La/R` approaches 1.
- Unicast 1:1, broadcast 1:all, multicast 1:group, anycast 1:nearest.
- Limited broadcast 255.255.255.255 (not routed); directed broadcast = subnet broadcast (routed, usually disabled).
- IPv6 has no broadcast; uses multicast (e.g. FF02::1 all nodes).
- Simplex / half-duplex / full-duplex.
- Ground wave (< 2 MHz), sky wave (2–30 MHz), line-of-sight (> 30 MHz).

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
