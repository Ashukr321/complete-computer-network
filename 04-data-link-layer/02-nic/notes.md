# NIC (Network Interface Card)

> Data Link Layer (OSI Layer 2) · Topic 2

## Definition

A **Network Interface Card (NIC)** — also network adapter, LAN card, or network interface controller — is the hardware that connects a computer to a network. It works at **Layer 1 (Physical)** and **Layer 2 (Data Link)** of the OSI model: it converts frames to signals on the medium and back, and it holds a globally unique **48-bit MAC address** burned in by the manufacturer. Today most NICs are integrated on the motherboard; add-in cards use PCIe, USB or M.2.

## How it works

**Transmit path**
1. The OS network stack builds a packet and the driver places a descriptor in the NIC's **transmit ring** in RAM.
2. The NIC fetches the data via **DMA**, adds the Ethernet preamble/SFD, computes the **FCS (CRC-32)**.
3. The **PHY** encodes the bits (e.g. PAM-5 for 1000BASE-T, PAM-4 for some 25G+/400G links) and drives them onto copper, fibre or radio.

**Receive path**
1. The PHY decodes the signal into bits; the MAC layer checks the FCS and the **destination MAC** (own unicast, broadcast, subscribed multicast — or anything in promiscuous mode).
2. Valid frames are DMA'd into the **receive ring buffer**.
3. The NIC raises an **interrupt** (moderated/coalesced, or polled via Linux NAPI) and the driver hands the frame to the stack.

## Key concepts / types

### Functions of a NIC

| Function | Description |
|----------|-------------|
| Framing | Build/parse Ethernet frames, add preamble and FCS |
| MAC addressing | 48-bit address: 24-bit OUI (vendor) + 24-bit device ID; filters incoming frames |
| Signal conversion | Digital bits <-> electrical, optical or radio signals (PHY) |
| Buffering | Tx/Rx ring buffers absorb bursts between bus and wire |
| Error detection | CRC-32 FCS check, drops corrupted frames |
| Media access | CSMA/CD (half-duplex Ethernet), CSMA/CA (Wi-Fi) |
| Auto-negotiation | Agrees speed and duplex with the switch port |
| Offloading | Checksum offload, TSO/LSO, LRO/GRO, RSS, VLAN tagging |
| Wake-on-LAN | Powers on the host on receiving a magic packet |

### Types of NIC

| Type | Interface / medium | Typical use |
|------|--------------------|-------------|
| Wired Ethernet | RJ-45, Cat5e/6/6a copper | Desktops, servers (1/2.5/10 GbE) |
| Wireless (WNIC) | Wi-Fi 802.11ac/ax/be antennas | Laptops, phones |
| Fibre | SFP/SFP+/QSFP28 transceivers | Data centres, 10–400 Gbps |
| USB | USB-A/C dongle | Laptops without ports |
| Virtual NIC (vNIC) | Software, e.g. VMware vmxnet3, virtio-net | Virtual machines, containers (veth) |
| SR-IOV VF | Hardware-partitioned virtual functions | Near-native VM networking |
| SmartNIC / DPU | On-board CPU/FPGA (e.g. NVIDIA BlueField, AWS Nitro) | Offload virtual switching, encryption, storage |

### Common Ethernet speeds

| Standard | Speed | Medium |
|----------|-------|--------|
| 100BASE-TX (Fast Ethernet) | 100 Mbps | Cat5 |
| 1000BASE-T (Gigabit) | 1 Gbps | Cat5e |
| 2.5GBASE-T / 5GBASE-T | 2.5/5 Gbps | Cat5e/6 |
| 10GBASE-T / 10GBASE-SR | 10 Gbps | Cat6a / multimode fibre |
| 25G / 40G / 100G / 400G | Up to 400 Gbps | Fibre or DAC |

### Duplex

| Half-duplex | Full-duplex |
|-------------|-------------|
| Send or receive, not both | Send and receive simultaneously |
| Uses CSMA/CD, collisions possible | No collisions, CSMA/CD disabled |
| Hubs, legacy | Switches, all modern links |

A **duplex mismatch** (one side full, other half) causes late collisions, CRC errors and very poor throughput.

### Promiscuous mode

Normally a NIC drops frames not addressed to it. In **promiscuous mode** it passes every frame to the OS. Used by Wireshark/tcpdump, IDS sensors and bridges. On a switched network you still only see your own, broadcast and flooded traffic unless you use a **SPAN/mirror port** or tap. (Wi-Fi has a separate **monitor mode** for raw 802.11 frames.)

### Inspecting a NIC

| OS | Command | Shows |
|----|---------|-------|
| Windows | `ipconfig /all` | MAC (Physical Address), IP, DHCP, DNS |
| Windows | `Get-NetAdapter` (PowerShell) | Link speed, status |
| Linux | `ip link` / `ip addr` | Interfaces, MAC, state, MTU |
| Linux | `ethtool eth0` | Speed, duplex, auto-negotiation, link detected |
| Linux | `ethtool -S eth0`, `ethtool -k eth0` | Driver statistics, offload features |
| Linux/macOS | `ifconfig` | Legacy equivalent |

### NIC teaming / bonding

Combining several NICs into one logical interface for **redundancy and/or bandwidth**.

| Linux bonding mode | Behaviour |
|--------------------|-----------|
| 0 balance-rr | Round-robin across links |
| 1 active-backup | One active, others standby (no switch config needed) |
| 2 balance-xor | Hash of MAC/IP selects link |
| 4 802.3ad (LACP) | Dynamic link aggregation, switch must support LACP (IEEE 802.1AX) |
| 6 balance-alb | Adaptive load balancing without switch support |

Windows Server calls this NIC Teaming / Switch Embedded Teaming. One TCP flow usually stays on one link (hashing), so a single flow does not exceed one link's speed.

## Real-world example

A database server with two 25 GbE SFP28 ports bonded with LACP to two top-of-rack switches (MLAG): if a cable or switch fails, traffic continues on the other link. RSS spreads incoming flows across CPU cores, and TSO lets the OS hand 64 KB chunks to the NIC to segment.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Offloads work from the CPU | Driver/firmware bugs can cause outages |
| Hardware MAC filtering and checksums | Integrated NICs limited in speed and features |
| Teaming gives redundancy and bandwidth | MAC can be spoofed (not a security identity) |
| SmartNICs isolate infrastructure from tenants | High-end NICs and optics are expensive |

## Key points to remember

- NIC works at OSI Layers 1 and 2; identified by a 48-bit MAC (OUI + device ID).
- Functions: framing, addressing/filtering, signal conversion, buffering, CRC, media access, offload.
- Uses DMA and ring buffers; interrupt coalescing and NAPI reduce CPU overhead.
- Full-duplex disables CSMA/CD; duplex mismatch = errors and slowness.
- Promiscuous mode = accept all frames (packet capture); switch still limits what you see.
- Tools: `ipconfig /all`, `ip link`, `ethtool`.
- Bonding: active-backup for redundancy, 802.3ad LACP for aggregation.
- vNIC for VMs, SR-IOV for near-native speed, SmartNIC/DPU for offloading infrastructure.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
