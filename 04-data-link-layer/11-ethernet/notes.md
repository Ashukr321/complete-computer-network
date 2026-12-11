# Ethernet (IEEE 802.3)

> Data Link Layer (OSI Layer 2) · Topic 11

Related: [Medium Access Control](../10-medium-access-control/notes.md) · [MAC Address](../01-mac-address/notes.md) · [Switch vs Bridge](../03-switch-vs-bridge/notes.md) · [Error Control](../06-error-control/notes.md)

## Definition

**Ethernet** is the dominant family of wired LAN technologies, standardised as **IEEE 802.3**. It defines the **physical layer** (cables, signalling, encoding, speeds from 10 Mbps to 800 Gbps) and the **MAC sublayer** of the data link layer (frame format, 48-bit MAC addressing, and in half-duplex mode the CSMA/CD access method). It provides a connectionless, unreliable (error-detecting, not error-correcting) frame delivery service.

## History

| Year | Milestone |
|---|---|
| 1973 | Bob Metcalfe and team invent Ethernet at Xerox PARC (2.94 Mbps, coax) |
| 1980–82 | DEC, Intel and Xerox publish **DIX Ethernet**; version 2 = **Ethernet II** (10 Mbps) |
| 1983 | IEEE **802.3** standard (10BASE5 thick coax) |
| 1990 | **10BASE-T** over twisted pair with hubs (star topology) |
| 1995 | **802.3u Fast Ethernet** (100BASE-TX), autonegotiation |
| 1998–99 | **Gigabit Ethernet**: 802.3z (1000BASE-X fibre), 802.3ab (1000BASE-T) |
| 2002 / 2006 | **10 Gigabit**: 802.3ae (fibre, full-duplex only), 802.3an (10GBASE-T) |
| 2010 onward | 40/100 GbE (802.3ba), 25/50 GbE, 200/400 GbE (802.3bs, 2017), 800 GbE |

## How it works

1. The network layer hands a packet (e.g. IPv4) to the Ethernet MAC.
2. The MAC builds a frame: destination MAC, source MAC, EtherType (0x0800), payload (padded to 46 B if shorter) and computes a **CRC-32 FCS**.
3. The PHY prepends the **preamble + SFD**, encodes bits (Manchester, 4B/5B, PAM-5, 64b/66b...) and transmits.
4. **Half-duplex (hub/shared) Ethernet:** uses CSMA/CD with binary exponential backoff. **Full-duplex switched Ethernet:** transmits immediately, no collisions possible.
5. The receiver syncs on the preamble, finds the SFD, checks the destination MAC (its own, broadcast, or a joined multicast; otherwise discards unless promiscuous), verifies the FCS (drops silently on error), and demultiplexes the payload by EtherType.
6. Senders leave at least a **96-bit inter-frame gap** (12 byte times) between frames.

## Key concepts / types

### Frame format

```text
| Preamble | SFD | Dest MAC | Src MAC | Type/Length |   Data + Pad   | FCS |
|    7     |  1  |    6     |    6    |      2      |   46 - 1500    |  4  |  bytes
 \___ PHY, not counted in frame size ___/
 Frame size = 6 + 6 + 2 + (46..1500) + 4 = 64 .. 1518 bytes
```

| Field | Size | Purpose |
|---|---|---|
| **Preamble** | 7 B | 10101010 repeated; lets receiver clock synchronise |
| **SFD** (Start Frame Delimiter) | 1 B | 10101011; last two 1s mark frame start |
| **Destination MAC** | 6 B | Placed first so switches can start forwarding (cut-through) quickly; LSB of first byte = I/G bit (1 = multicast/broadcast) |
| **Source MAC** | 6 B | Always unicast; switches learn it |
| **Type / Length** | 2 B | EtherType (Ethernet II) or length (802.3) |
| **Data + Pad** | 46–1500 B | Payload; padded to 46 B minimum |
| **FCS** | 4 B | CRC-32 over destination through data |

- **Minimum frame 64 B**, **maximum 1518 B** (both exclude preamble/SFD). On the wire add 8 B preamble+SFD and 12 B gap.
- **Padding example:** an ARP request has 28 B payload → padded with 18 B to reach 46 B.
- **Runt** = frame < 64 B (usually a collision fragment); **giant** = frame > 1518 B (or 1522 tagged) without jumbo support.

### 802.1Q VLAN tag

Inserted between Source MAC and Type, adds **4 bytes** → max frame **1522 B**.

| Subfield | Size | Meaning |
|---|---|---|
| TPID | 16 bits | 0x8100 (identifies a tagged frame) |
| PCP | 3 bits | Priority 0–7 (802.1p QoS) |
| DEI | 1 bit | Drop eligible indicator |
| VID | 12 bits | VLAN ID 0–4095 (1–4094 usable) |

Q-in-Q (802.1ad) stacks a second tag (outer TPID 0x88A8).

### Ethernet II vs IEEE 802.3 (type/length rule)

| Value of the 2-byte field | Interpretation |
|---|---|
| ≤ 1500 (0x05DC) | **Length** of data (IEEE 802.3 frame); payload starts with 802.2 LLC header (DSAP, SSAP, control), optionally SNAP |
| ≥ 1536 (**0x0600**) | **EtherType** (Ethernet II / DIX frame) |
| 1501–1535 | Undefined |

Common EtherTypes: 0x0800 IPv4, 0x86DD IPv6, 0x0806 ARP, 0x8100 802.1Q, 0x8847 MPLS, 0x88CC LLDP. Almost all IP traffic uses Ethernet II; 802.3 + LLC is used by STP BPDUs, for example. Since 1997 (802.3x) IEEE accepts both interpretations.

### Efficiency worked examples

- **Max-size frame:** 1500 B payload, wire bytes = 1500 + 18 + 8 + 12 = 1538 B → 1500 / 1538 = **97.5%**.
- **Min-size frame:** 46 B payload, wire bytes = 64 + 8 + 12 = 84 B → 46 / 84 = **54.8%**.
- **Max frame rate on 1 Gbps** (min frames): 10^9 / (84 × 8) = **1,488,095 frames/s** (≈ 1.488 Mpps, the classic line-rate figure); on 10 Gbps ≈ 14.88 Mpps.

### CSMA/CD in classic Ethernet vs switched full-duplex

- Classic Ethernet (coax bus, hubs) is a single **collision domain** in **half-duplex**: CSMA/CD with 1-persistent sensing, jam signal, BEB (K ∈ [0, 2^min(n,10) − 1], 16 attempts), slot time 512 bit times.
- The **64-byte minimum frame** exists so that Tt ≥ 2Tp: at 10 Mbps, 512 bits = 51.2 µs covers the round trip of a maximal 2500 m network.
- **Modern switched Ethernet** is full-duplex: each link is point-to-point, separate pairs/fibres carry each direction, and the switch buffers frames per port. There is no shared medium and **no collisions**, so CSMA/CD is disabled. Each switch port is its own collision domain. 10 Gbps and faster standards support **full-duplex only**. The 64 B minimum is kept for backward compatibility.
- Congestion in full-duplex is handled by switch buffering and optional **PAUSE frames** (802.3x flow control) instead.

### Physical-layer standards and naming

Naming: **<speed>BASE-<medium/coding>**. Speed in Mbps (or G for Gbps); **BASE** = baseband signalling; suffix: a number = approximate max segment length in hundreds of metres (5 = 500 m, 2 = 185 m), **T** = twisted pair, **F** = fibre, **X** = block coding (4B/5B or 8B/10B), **S/L/E** = short/long/extended wavelength or reach, **R** = 64b/66b coding.

| Standard | Speed | Medium | Max length | Encoding / notes |
|---|---|---|---|---|
| 10BASE5 | 10 Mbps | Thick coax (bus) | 500 m | Manchester, vampire taps |
| 10BASE2 | 10 Mbps | Thin coax (bus) | 185 m | Manchester, BNC T-connectors |
| 10BASE-T | 10 Mbps | Cat3 UTP, 2 pairs | 100 m | Manchester, hub/switch star |
| 100BASE-TX | 100 Mbps | Cat5 UTP, 2 pairs | 100 m | 4B/5B + MLT-3 |
| 100BASE-FX | 100 Mbps | Multimode fibre | 2 km (full duplex) | 4B/5B + NRZI |
| 1000BASE-T | 1 Gbps | Cat5e UTP, 4 pairs | 100 m | PAM-5, all 4 pairs both directions with echo cancellation |
| 1000BASE-SX | 1 Gbps | Multimode fibre, 850 nm | 220–550 m | 8B/10B |
| 1000BASE-LX | 1 Gbps | Single-mode fibre, 1310 nm | 5 km | 8B/10B |
| 10GBASE-T | 10 Gbps | Cat6a (Cat6 up to 55 m) | 100 m | PAM-16 / DSQ128, LDPC |
| 10GBASE-SR | 10 Gbps | Multimode fibre, 850 nm | 300 m (OM3), 400 m (OM4) | 64b/66b |
| 10GBASE-LR | 10 Gbps | Single-mode, 1310 nm | 10 km | 64b/66b |
| 10GBASE-ER | 10 Gbps | Single-mode, 1550 nm | 40 km | 64b/66b |

### Cabling

| Category | Typical use | Bandwidth |
|---|---|---|
| Cat3 | 10BASE-T, telephone | 16 MHz |
| Cat5 / Cat5e | 100BASE-TX / 1000BASE-T | 100 MHz |
| Cat6 | 1 Gbps, 10 Gbps up to 55 m | 250 MHz |
| Cat6a | 10GBASE-T to 100 m | 500 MHz |

Straight-through cables connect unlike devices (PC to switch), crossover connects like devices (switch to switch); **Auto-MDI/MDIX** on modern ports makes this irrelevant. Fibre: multimode (larger core, LED/VCSEL, shorter reach) vs single-mode (9 µm core, laser, km range).

### Autonegotiation

- Defined in 802.3u (clause 28); devices exchange **Fast Link Pulse (FLP)** bursts advertising speeds, duplex and pause ability, and pick the **highest common mode** (priority: 1000 full > 1000 half > 100 full > 100 half > 10 full > 10 half).
- **Mandatory for 1000BASE-T** (also negotiates master/slave clocking).
- If one side is hard-coded, the autonegotiating side can detect the speed (**parallel detection**) but not duplex, so it falls back to **half duplex**. Result: **duplex mismatch**, late collisions, CRC errors, poor throughput. Rule: autonegotiate on both ends or hard-code both identically.

### MTU and jumbo frames

- Standard Ethernet **MTU = 1500 bytes** (the payload size seen by IP). TCP MSS on Ethernet = 1500 − 20 − 20 = 1460 B.
- **Jumbo frames**: payloads up to about **9000 B** (non-standard, vendor-supported). Fewer frames and interrupts, efficiency 9000 / 9038 = 99.6% vs 97.5%. Every device on the path must support the same MTU, otherwise frames are dropped (or IP fragments / PMTUD must work). Used in data centres, iSCSI/NFS storage networks.
- **Baby giants**: 1504–1600 B frames to accommodate tags such as Q-in-Q or MPLS labels.

### Manchester encoding (10 Mbps Ethernet)

- Each bit has a transition in the **middle**: IEEE 802.3 convention **0 = high-to-low**, **1 = low-to-high**.
- Self-clocking and DC-balanced, but needs **twice the baud rate**: 10 Mbps → **20 Mbaud** (20 MHz signalling).
- Faster Ethernet versions replaced it with more efficient codes (4B/5B + MLT-3 at 100 Mbps: 125 Mbaud for 100 Mbps; PAM-5; 64b/66b).

```text
Bits:          1        0        1        1        0
Half-bits:    L  H  |  H  L  |  L  H  |  L  H  |  H  L
                 ^        v        ^        ^        v      (mid-bit transition)
1 = low->high in the middle, 0 = high->low in the middle.
Extra transitions at bit boundaries occur when two equal bits follow each other (1 then 1).
```

### Hubs vs switches

| Feature | Hub (repeater) | Switch (multiport bridge) |
|---|---|---|
| OSI layer | Physical (L1) | Data link (L2) |
| Forwarding | Repeats bits to all ports | Forwards frames only to the port of the destination MAC (MAC table) |
| Collision domain | One shared domain | One per port |
| Broadcast domain | One | One per VLAN |
| Duplex | Half only (CSMA/CD) | Full duplex |
| Bandwidth | Shared among all ports | Dedicated per port |
| Security | Every port sees all traffic | Unicast isolated (except flooding of unknown destinations) |

## Real-world example

A typical office: PCs connect over Cat6 to an access switch at 1000BASE-T full duplex (autonegotiated), access switches uplink over 10GBASE-SR fibre to the core, and servers use 25/100 GbE in the data centre with jumbo frames on the storage VLAN. Frames carry 802.1Q tags on trunks between switches (1522 B max). Running `ethtool eth0` on Linux shows "Speed: 1000Mb/s, Duplex: Full, Auto-negotiation: on".

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Cheap, ubiquitous, simple, plug and play | Best-effort: no delivery guarantee or retransmission |
| Scales from 10 Mbps to 800 Gbps with the same frame format | Copper distance limited to 100 m |
| Full-duplex switching removes collisions | Broadcast flooding limits flat-network size (needs VLANs/routing) |
| Backward compatible via autonegotiation | Jumbo frames are not standardised; MTU mismatches cause silent drops |

## Key points to remember

- Frame: Preamble 7 + SFD 1 | Dest 6 | Src 6 | Type/Length 2 | Data 46–1500 | FCS 4.
- Frame size 64–1518 B (1522 with 802.1Q); IFG 96 bits.
- Field ≥ 0x0600 = EtherType (Ethernet II); ≤ 1500 = length (802.3 + LLC).
- 64 B minimum comes from CSMA/CD: Tt ≥ 2Tp (512 bit times).
- Switched full-duplex Ethernet has no collisions, so no CSMA/CD; 10G+ is full-duplex only.
- 10 Mbps uses Manchester (20 Mbaud); 100BASE-TX 4B/5B + MLT-3; 1000BASE-T PAM-5 on 4 pairs.
- Naming: speed + BASE + medium (T, F, X, SR, LR...).
- Duplex mismatch comes from one side hard-coded, the other autonegotiating.
- MTU 1500, MSS 1460; jumbo ≈ 9000.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
