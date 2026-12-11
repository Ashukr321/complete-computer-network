# Switch vs Bridge

> Data Link Layer (OSI Layer 2) · Topic 3

## Definition

- **Bridge**: a Layer 2 (Data Link) device that connects **two (or a few) LAN segments** and forwards frames between them based on **MAC addresses**. It filters traffic so local frames stay on their own segment, splitting one collision domain into separate ones. Classic bridges were software-based and used **store-and-forward**. Standard: **IEEE 802.1D**.
- **Switch**: essentially a **multiport bridge** - a Layer 2 device with many ports (8 to 48+), where **each port is its own collision domain**, forwarding is done in **hardware (ASICs)** at wire speed, and full-duplex links eliminate collisions entirely.

Both learn MAC addresses, filter and forward frames, and run Spanning Tree Protocol to prevent loops.

## How it works (MAC learning, flooding, filtering, forwarding)

1. **Frame arrives** on port P with source MAC `S` and destination MAC `D`.
2. **Learning**: the device records `S -> port P` in its **MAC address table** (CAM table) with a timestamp. Default aging time is **300 seconds**.
3. **Lookup**: the device looks up `D` in the MAC table.
4. **Filtering**: if `D` is known on the **same port P**, the frame is dropped (no need to forward - the destination is on the same segment).
5. **Forwarding**: if `D` is known on a **different port**, the frame is sent out only that port (unicast forwarding).
6. **Flooding**: if `D` is **unknown** (unknown unicast), **broadcast** (`FF:FF:FF:FF:FF:FF`) or **multicast** (without IGMP snooping), the frame is sent out **all ports except** the incoming one (within the same VLAN).
7. When the destination replies, its MAC is learned too, so later frames are forwarded directly.

## Key concepts / types

### Switching methods

| Method | How it works | Latency | Error checking | Notes |
|---|---|---|---|---|
| Store-and-forward | Receives the **entire frame**, checks the **FCS (CRC-32)**, then forwards | Highest (depends on frame size) | Yes - drops corrupted frames | Required when port speeds differ; default on most modern switches |
| Cut-through | Starts forwarding after reading the **destination MAC (first 6 bytes after preamble)** | Lowest, constant | No - may forward corrupted frames | Used in low-latency data centers, HFT |
| Fragment-free (modified cut-through) | Waits for the first **64 bytes** (minimum frame size) before forwarding | Medium | Partial - filters collision fragments (runts) | Collisions normally happen within first 64 bytes |

### Collision domain vs broadcast domain

| Device | Layer | Collision domains | Broadcast domains |
|---|---|---|---|
| Hub / repeater | L1 | 1 for all ports | 1 |
| Bridge | L2 | 1 per port (segment) | 1 |
| Switch | L2 | 1 per port | 1 per VLAN (1 by default) |
| Router | L3 | 1 per interface | 1 per interface |

- **Collision domain**: segment where simultaneous transmissions collide (relevant for half-duplex CSMA/CD).
- **Broadcast domain**: set of devices that receive each other's broadcasts. Bridges and switches **do not** break broadcast domains; **routers and VLANs** do.

### Spanning Tree Protocol (STP) - brief

- Redundant links between bridges/switches create **Layer 2 loops**; Ethernet frames have no TTL, so loops cause **broadcast storms**, MAC table instability and duplicate frames.
- **STP (IEEE 802.1D)** builds a loop-free tree:
  1. Elect a **root bridge** (lowest bridge ID = priority (default 32768) + MAC address).
  2. Each non-root switch picks a **root port** (lowest path cost to root).
  3. Each segment picks a **designated port**.
  4. All other ports are **blocked**.
- Exchanges **BPDUs** every 2 seconds (hello timer). Classic STP convergence is 30-50 s (port states: blocking, listening, learning, forwarding).
- **RSTP (802.1w)** converges in about 1-2 seconds; **MSTP (802.1s)** maps multiple VLANs to spanning-tree instances.

### Switch vs Bridge comparison

| Feature | Bridge | Switch |
|---|---|---|
| OSI layer | Layer 2 | Layer 2 (L3 switches also route) |
| Number of ports | Usually 2-4 | Many (8, 24, 48+) |
| Implementation | Software (CPU) in classic bridges | Hardware ASICs, TCAM/CAM |
| Speed | Slower | Wire speed on all ports simultaneously |
| Switching method | Store-and-forward | Store-and-forward, cut-through, fragment-free |
| Duplex | Typically half-duplex segments (shared media) | Full-duplex per port (no collisions) |
| Collision domains | One per segment (few) | One per port |
| Buffering | Limited | Per-port / shared buffers |
| VLAN support | No (classic) | Yes (802.1Q) |
| Extra features | Basic | VLANs, QoS, port security, PoE, link aggregation, IGMP snooping, SPAN mirroring |
| Typical use | Joining two legacy segments, Linux bridge for VMs, wireless bridges | Every modern LAN access/distribution/data center |
| Cost per port | Higher (historically) | Low |

## Real-world example

An office has a 24-port switch. PC-A (`AA:AA..`, port 1) sends to PC-B (`BB:BB..`, port 5) for the first time:

- Switch learns `AA:AA -> port 1`, does not know `BB:BB`, so it **floods** to ports 2-24.
- PC-B replies; switch learns `BB:BB -> port 5` and forwards the reply **only to port 1**.
- Subsequent frames between them go only between ports 1 and 5; other ports never see them.

View the table on Cisco IOS: `show mac address-table`; on Linux bridge: `bridge fdb show`. A modern example of a "bridge" is the Linux `br0` bridge connecting VMs/containers (`docker0` is a Linux bridge) or a wireless bridge linking two buildings.

## Advantages / Disadvantages

| | Bridge | Switch |
|---|---|---|
| Advantages | Simple, cheap way to join two segments; reduces collisions; protocol-transparent | High performance, many collision domains, VLANs, security and QoS features, full-duplex |
| Disadvantages | Few ports, slower (software), does not stop broadcasts | Does not stop broadcasts without VLANs, MAC flooding attacks, loops without STP, more expensive than hubs |

## Key points to remember

- A switch is a **multiport bridge** implemented in hardware.
- MAC table operations: **learn (source), flood (unknown/broadcast), filter (same port), forward (known port)**, aging 300 s.
- Learning uses the **source** MAC; forwarding decision uses the **destination** MAC.
- Store-and-forward checks FCS; cut-through reads only the destination MAC; fragment-free reads the first 64 bytes.
- Each switch port = separate collision domain; whole switch = one broadcast domain (per VLAN).
- Routers / VLANs break broadcast domains; bridges / switches break collision domains.
- STP (802.1D) prevents L2 loops by electing a root bridge and blocking redundant ports; RSTP (802.1w) is faster.
- Security issues: MAC flooding (CAM overflow -> switch floods like a hub) - mitigate with port security.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
