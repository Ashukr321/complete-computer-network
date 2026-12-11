# Packet Switching

> Network Layer (OSI Layer 3) · Topic 11

## Definition

**Packet switching** is a method of transferring data in which a message is broken into small units called **packets**, each carrying a header (addresses, sequence number, etc.). Packets are sent independently or along a logical path through shared links, and each switch/router uses **store-and-forward**: it receives a whole packet, checks it, and forwards it on the next link. No dedicated end-to-end path is reserved; link bandwidth is shared statistically among all users.

## How it works

1. The sender splits the message into packets (e.g. max 1500-byte IP payload on Ethernet).
2. Each packet gets a header: source/destination address, sequence number, error check, TTL.
3. Packets enter the network; each router stores the full packet in a buffer.
4. The router looks up the destination in its forwarding table and puts the packet in the output queue of the chosen link.
5. Packets may queue (queuing delay) or be dropped if buffers are full.
6. The receiver collects packets and reassembles them in order (done by TCP for IP networks); missing packets are retransmitted by the transport layer.

## Key concepts / types

### Circuit vs message vs packet switching

| Feature | Circuit switching | Message switching | Packet switching |
|---------|-------------------|-------------------|------------------|
| Path | Dedicated, reserved end to end | No reservation, hop by hop | No reservation, hop by hop (or virtual circuit) |
| Setup phase | Required | Not required | Datagram: no / VC: yes |
| Unit | Continuous bit stream | Whole message | Small packets |
| Store-and-forward | No | Yes (whole message) | Yes (per packet) |
| Bandwidth use | Wasted when idle | Better | Best (statistical multiplexing) |
| Delay | Low and constant after setup | High (whole message stored at each node) | Low but variable (queuing) |
| Congestion | Call blocked at setup | Possible | Packets delayed/dropped |
| Order | Guaranteed | Guaranteed | Datagram: not guaranteed |
| Example | PSTN telephone network | Telegraph, early email relays | Internet (IP), ATM, Frame Relay |

### 1. Connection-oriented packet switching (virtual circuit)

A logical path is set up before data transfer; all packets follow that same path.

- **Setup**: a setup request travels to the destination; each switch allocates a **Virtual Circuit Identifier (VCI)** for the link and records an entry `(in port, in VCI) -> (out port, out VCI)`. Resources may be reserved.
- **Data transfer**: each packet carries only the short VCI (not full addresses). Switches swap the label per hop and forward. Packets arrive **in order**.
- **Teardown**: a release message removes the table entries.
- VCIs have **local (per-link) significance**, not global.
- Types: **PVC** (permanent, configured by admin) and **SVC** (switched, set up on demand).
- Examples: ATM, Frame Relay (DLCI), X.25, and conceptually MPLS label switching.

### 2. Connectionless packet switching (datagram)

- No setup; every packet carries full source and destination addresses.
- Each router decides independently per packet, so packets may take **different routes**, arrive **out of order**, be duplicated or lost.
- No per-flow state in routers, so it is robust: if a link fails, routing simply adapts.
- Example: **IP** (best-effort delivery; reliability added end-to-end by TCP).

### Datagram vs virtual circuit

| Aspect | Datagram | Virtual circuit |
|--------|----------|-----------------|
| Connection setup | None | Required |
| Addressing in packet | Full destination address | Short VC number |
| Router state | None per flow | Per-VC table entry |
| Routing decision | Per packet | Once, at setup |
| Order | May be out of order | In order |
| Failure effect | Reroute, only lost packets affected | All VCs through failed node break |
| QoS | Hard | Easier (resources reserved) |

### Protocols

**IP (Internet Protocol)** — connectionless datagram service at Layer 3; IPv4 (RFC 791) and IPv6 (RFC 8200). Variable-size packets, best effort, TTL/Hop Limit to prevent loops.

**ATM (Asynchronous Transfer Mode)** — connection-oriented, uses fixed-size **53-byte cells** = **5-byte header + 48-byte payload**.

| ATM element | Detail |
|-------------|--------|
| VPI | Virtual Path Identifier (8 bits UNI, 12 bits NNI), groups many VCs |
| VCI | Virtual Channel Identifier (16 bits) |
| Other header fields | GFC (UNI only, 4 bits), PT (3), CLP (1, cell loss priority), HEC (8, header checksum) |
| AAL (ATM Adaptation Layer) | Segments higher-layer data into 48-byte payloads: AAL1 (constant bit rate voice), AAL2 (variable bit rate, compressed voice), AAL3/4, AAL5 (data, most common, used for IP over ATM) |
| Why fixed cells | Predictable, hardware-switchable, low jitter for voice. 48 bytes was a compromise between 32 and 64 |

### Store-and-forward delay calculation

Transmission delay per link = `L / R` (packet length / link rate). With `N` links (N−1 routers), ignoring propagation and queuing:

- **One packet**: `d = N × L/R`
- **P packets back-to-back (pipelining)**: `d = (N + P − 1) × L/R`

**Example**: Message 3 Mb, link rate R = 1 Mbps, 3 links (2 routers).

- **Message switching (send as one 3 Mb unit)**: 3 Mb / 1 Mbps = 3 s per link → 3 × 3 = **9 s**.
- **Packet switching, 3 packets of 1 Mb**: L/R = 1 s → (3 + 3 − 1) × 1 = **5 s**.
- **30 packets of 100 kb**: L/R = 0.1 s → (3 + 30 − 1) × 0.1 = **3.2 s**.

Smaller packets allow pipelining across hops, which is why packet switching beats message switching (until header overhead dominates).

Total nodal delay in general: `d_nodal = d_proc + d_queue + d_trans + d_prop` where `d_prop = distance / propagation speed` (about 2 × 10^8 m/s in copper/fibre).

## Real-world example

Loading a web page: the HTTP response is split by TCP into segments, each wrapped in an IP datagram. Some packets may go via one ISP path and some via another; TCP reorders them using sequence numbers. Meanwhile your link is shared with thousands of other flows, which is statistical multiplexing.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Efficient bandwidth use (statistical multiplexing) | Variable delay (jitter) from queuing |
| No setup delay (datagram) | Packets can be lost, duplicated or reordered |
| Robust to link failure (rerouting) | Header overhead in every packet |
| Supports many simultaneous users | QoS harder than circuit switching |
| Cheaper, scales well | Congestion possible under heavy load |

## Key points to remember

- Packet switching = split into packets + store-and-forward + shared links.
- Two types: **datagram** (connectionless, IP) and **virtual circuit** (connection-oriented, ATM, Frame Relay, X.25).
- VC phases: setup → data transfer → teardown; VCI is link-local and swapped per hop.
- ATM cell = 53 bytes = 5 header + 48 payload; VPI/VCI identify the connection; AAL5 for data.
- Store-and-forward: `(N + P − 1) × L/R` for P packets over N links.
- Circuit switching: dedicated path, constant delay, wasteful; telephone network.
- Message switching: whole message stored at each hop, highest delay.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
