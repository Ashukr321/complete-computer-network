# Data Link Layer Protocols

> Data Link Layer (OSI Layer 2) · Topic 4

## Definition

The **Data Link Layer (OSI Layer 2)** provides **node-to-node (hop-to-hop)** delivery of frames over a single physical link. It takes packets from the Network layer, wraps them in **frames**, adds physical (MAC) addresses, detects errors, and controls who may use a shared medium. Its protocols are mostly defined by **IEEE 802** (Ethernet 802.3, Wi-Fi 802.11, VLAN 802.1Q, STP 802.1D) and the IETF/ISO for WAN links (PPP RFC 1661, HDLC ISO 13239).

## How it works

1. Receive a packet from Layer 3 (IPv4/IPv6/ARP).
2. **Framing**: add header (addresses, type, control) and trailer (FCS); mark frame boundaries (preamble, flags, length fields).
3. **Addressing**: put source/destination MAC (Ethernet/Wi-Fi) or address field (HDLC).
4. **Access control**: decide when the node may transmit on a shared medium (CSMA/CD, CSMA/CA, token).
5. Send bits through the Physical layer.
6. Receiver checks the **FCS (CRC-32)**; bad frames are dropped (Ethernet) or retransmitted (HDLC/802.11 ARQ).
7. **Flow control** (where implemented) prevents a fast sender overwhelming a slow receiver.

## Key concepts / types

### Functions

| Function | What it does | Example |
|---|---|---|
| Framing | Divides bit stream into frames, marks start/end | Ethernet preamble + SFD, HDLC flag `01111110` |
| Physical addressing | Adds source/destination hardware addresses | 48-bit MAC `00:1A:2B:3C:4D:5E` |
| Error control | Detects (CRC) and optionally retransmits | Ethernet FCS, HDLC ARQ |
| Flow control | Matches sender rate to receiver | Stop-and-wait, sliding window, Ethernet PAUSE (802.3x) |
| Access control | Who transmits on a shared medium | CSMA/CD, CSMA/CA, token passing |

### Sublayers (IEEE 802)

| Sublayer | Role | Standard |
|---|---|---|
| **LLC** – Logical Link Control (upper) | Interface to Layer 3, multiplexing network protocols, optional flow/error control | IEEE 802.2 |
| **MAC** – Media Access Control (lower) | Framing, MAC addressing, medium access, FCS | 802.3 (Ethernet), 802.11 (Wi-Fi) |

### Protocols

| Protocol | Type | Key facts |
|---|---|---|
| **Ethernet (802.3 / Ethernet II)** | LAN | 48-bit MAC, frame 64–1518 B (1522 with VLAN tag), MTU 1500, CRC-32 FCS, no ACKs |
| **PPP** (RFC 1661) | Point-to-point WAN | Byte-oriented, HDLC-like framing, LCP for link setup, NCP (IPCP) for IP config, auth PAP/CHAP, used in PPPoE (DSL) |
| **HDLC** (ISO 13239) | Point-to-point / multipoint WAN | Bit-oriented, flag `0x7E`, bit stuffing, I/S/U frames, sliding window ARQ; Cisco default on serial links |
| **SLIP** (RFC 1055) | Serial point-to-point | Very simple: just END byte `0xC0` delimiter, no error detection, no addressing, no auth, IP only — replaced by PPP |
| **Wi-Fi (IEEE 802.11)** | Wireless LAN | CSMA/CA, up to 4 address fields, link-layer ACKs, RTS/CTS |
| **VLAN (IEEE 802.1Q)** | LAN segmentation | 4-byte tag inserted after source MAC: TPID `0x8100` + 3-bit PCP + 1-bit DEI + 12-bit VID (4094 usable VLANs) |
| **STP (IEEE 802.1D)** | Loop prevention | Elects root bridge (lowest bridge ID), blocks redundant ports via BPDUs; RSTP 802.1w converges in seconds |
| ARP (RFC 826) | Address resolution | Maps IPv4 to MAC, broadcast request, unicast reply |

### Ethernet II frame format

```text
+----------+-----+---------+---------+-----------+-----------------+-------+
| Preamble | SFD | Dst MAC | Src MAC | EtherType |     Payload     |  FCS  |
|  7 bytes | 1 B | 6 bytes | 6 bytes |  2 bytes  | 46 - 1500 bytes | 4 B   |
+----------+-----+---------+---------+-----------+-----------------+-------+
EtherType: 0x0800 IPv4, 0x86DD IPv6, 0x0806 ARP, 0x8100 802.1Q tag
Min frame 64 B, max 1518 B (header 14 + payload + FCS 4), preamble not counted
```

### HDLC frame and frame types

```text
+----------+---------+---------+------------------+---------+----------+
|   Flag   | Address | Control |   Information    |   FCS   |   Flag   |
| 01111110 | 8 bits  | 8/16 b  |    variable      | 16/32 b | 01111110 |
+----------+---------+---------+------------------+---------+----------+
```

| Frame type | Control field starts with | Purpose |
|---|---|---|
| **I-frame** (Information) | `0` | Carries user data + piggybacked ACK, N(S) and N(R) sequence numbers |
| **S-frame** (Supervisory) | `10` | Flow/error control only: RR (Receive Ready), RNR (Receive Not Ready), REJ (Go-Back-N), SREJ (Selective Reject) |
| **U-frame** (Unnumbered) | `11` | Link management: SABM/SNRM (set mode), DISC, UA, FRMR |

Bit stuffing: after five consecutive `1`s in data, a `0` is inserted so data never looks like the flag.

### MAC (multiple access) protocols

| Protocol | Idea | Max efficiency / notes |
|---|---|---|
| **Pure ALOHA** | Send any time; if collision, wait random time and resend. Vulnerable period = 2T | S = G·e^(-2G), max **18.4%** at G = 0.5 |
| **Slotted ALOHA** | Send only at slot start; vulnerable period = T | S = G·e^(-G), max **36.8%** at G = 1 |
| **CSMA** | Listen before talk (1-persistent, non-persistent, p-persistent) | Collisions still possible due to propagation delay |
| **CSMA/CD** | Listen, transmit, detect collision, send jam signal, binary exponential backoff | Classic half-duplex Ethernet; needs frame time ≥ 2 × propagation delay (hence 64 B minimum) |
| **CSMA/CA** | Avoid collisions: sense, wait DIFS + random backoff, optional RTS/CTS, ACK every frame | Wi-Fi, because radios cannot detect collisions while sending (hidden node problem) |
| **Token passing** | Only holder of a token transmits | Token Ring (802.5), FDDI; no collisions, deterministic |
| Channelization | Divide the channel | FDMA, TDMA, CDMA |

## Real-world example

On your PC, `ipconfig /all` (Windows) or `ip link` (Linux) shows your MAC address. A switch learns MACs into its **CAM table** (`show mac address-table` on Cisco), forwards frames per VLAN, and STP blocks one of two redundant uplinks to prevent a broadcast storm. Your home fibre/DSL connection may use **PPPoE** to authenticate with the ISP, and your laptop's Wi-Fi uses **CSMA/CA** with link-layer ACKs.

## Advantages / Disadvantages

| Protocol | Advantage | Disadvantage |
|---|---|---|
| Ethernet | Cheap, fast (up to 400/800 Gbps), simple | No reliability at L2, broadcast domain limits |
| PPP | Auth, multi-protocol, IP negotiation | Point-to-point only |
| HDLC | Reliable (ARQ), efficient bit-oriented | Vendor variants not interoperable (Cisco HDLC) |
| CSMA/CA | Works on wireless | Overhead (backoff, ACKs) lowers throughput |
| Token passing | No collisions, predictable | Token loss handling, complex, obsolete |

## Key points to remember

- Layer 2 = node-to-node delivery of **frames** using **MAC addresses**.
- Two sublayers: LLC (802.2) above, MAC below.
- Ethernet: preamble 7 + SFD 1, header 14, payload 46–1500, FCS 4; frame 64–1518 bytes.
- 802.1Q tag = 4 bytes, TPID 0x8100, 12-bit VLAN ID.
- HDLC: flag 01111110, bit stuffing, I/S/U frames.
- PPP: LCP + NCP, PAP/CHAP; SLIP has no error detection or auth.
- Pure ALOHA 18.4% (1/2e), slotted ALOHA 36.8% (1/e).
- CSMA/CD = wired detection (obsolete with full-duplex switches); CSMA/CA = wireless avoidance.
- STP prevents L2 loops; root bridge = lowest priority + MAC.
- Switches operate at L2; routers at L3.
- Reference: [Wikipedia – Data link layer](https://en.wikipedia.org/wiki/Data_link_layer), [RFC 1661 (PPP)](https://www.rfc-editor.org/rfc/rfc1661).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
