# MAC Address

> Data Link Layer (OSI Layer 2) · Topic 1

## Definition

A **MAC (Media Access Control) address** is a **48-bit (6-byte) Layer 2 hardware address** that identifies a network interface (NIC) on a local network segment such as Ethernet or Wi-Fi (IEEE 802). It is also called the **physical**, **hardware**, **burned-in (BIA)** or **Ethernet** address. Frames are delivered within a LAN using MAC addresses; IP addresses are used end-to-end across networks.

The IEEE calls this format **EUI-48** (formerly MAC-48). A 64-bit form, **EUI-64**, is used in some technologies (and in IPv6 interface IDs).

## Format

48 bits = 12 hexadecimal digits, written in several styles:

| Style | Example | Used by |
|-------|---------|---------|
| Colon | `00:1A:2B:3C:4D:5E` | Linux, macOS |
| Hyphen | `00-1A-2B-3C-4D-5E` | Windows |
| Dotted (3 groups of 4) | `001a.2b3c.4d5e` | Cisco |

Structure:

| Bytes | Name | Assigned by |
|-------|------|-------------|
| First 3 bytes (24 bits) | **OUI** (Organizationally Unique Identifier) | **IEEE Registration Authority** to the manufacturer (e.g. `00:1A:2B`) |
| Last 3 bytes (24 bits) | **NIC-specific** / device identifier | Manufacturer, unique per interface |

The OUI identifies the vendor; online OUI lookup tools or Wireshark show "Cisco_3c:4d:5e", "Apple_...", "IntelCor_...".

## Special bits in the first byte

The two least-significant bits of the **first octet** have special meaning:

| Bit | Name | 0 | 1 |
|-----|------|---|---|
| Bit 0 (LSB, "I/G") | Individual/Group | **Unicast** | **Multicast** (group) |
| Bit 1 ("U/L") | Universal/Local | **Universally administered** (UAA, burned in by vendor, OUI valid) | **Locally administered** (LAA, set by admin/software) |

Quick check on the **second hex digit** of the address:
- Odd (1,3,5,7,9,B,D,F) -> multicast.
- 2, 6, A, E -> locally administered unicast (e.g. randomized Wi-Fi MACs, VMs, Docker `02:42:...`).

## Address types

| Type | Description | Example |
|------|-------------|---------|
| **Unicast** | One specific NIC, I/G bit = 0 | `00:1A:2B:3C:4D:5E` |
| **Multicast** | Group of NICs, I/G bit = 1 | IPv4 multicast `01:00:5E:xx:xx:xx`, IPv6 `33:33:xx:xx:xx:xx`, STP BPDU `01:80:C2:00:00:00` |
| **Broadcast** | All NICs on the segment (all 48 bits set) | `FF:FF:FF:FF:FF:FF` |

## How it works (step-by-step)

1. A host wants to send an IP packet. It determines the next-hop IP (local host or default gateway).
2. It resolves the next hop's MAC using **ARP** (IPv4) or **NDP** (IPv6).
3. It builds an Ethernet frame: **destination MAC, source MAC, EtherType**, payload, FCS.
4. The **switch** learns the source MAC on the incoming port (MAC address table / CAM table) and forwards by destination MAC; unknown unicast, broadcast and multicast are flooded within the VLAN.
5. The receiving NIC accepts frames addressed to its MAC, broadcast, or multicast groups it has joined (unless in promiscuous mode).
6. At each **router hop**, MAC addresses are **rewritten** (new source = router interface, new destination = next hop), while IP addresses stay the same (unless NAT).

## MAC vs IP address

| Feature | MAC address | IP address |
|---------|-------------|-----------|
| Layer | Data link (L2) | Network (L3) |
| Size | 48 bits | 32 bits (IPv4) / 128 bits (IPv6) |
| Format | Hex `00:1A:2B:3C:4D:5E` | Decimal `192.168.1.10` / hex `2001:db8::1` |
| Assigned by | Manufacturer (IEEE OUI), or OS/admin if locally administered | Admin, DHCP, SLAAC, ISP |
| Scope | Local segment (broadcast domain) only | Global, routable across networks |
| Changes across hops | Yes, rewritten at every router | No (except NAT) |
| Structure | Flat (OUI + device), not hierarchical | Hierarchical (network + host) |
| Purpose | Deliver frame to the right NIC on the link | Deliver packet to the right host across the Internet |
| Resolution protocol | ARP / NDP maps IP -> MAC | DNS maps name -> IP |
| Used by device | Switch (MAC table) | Router (routing table) |

Analogy: MAC is like a person's Aadhaar/ID number (identifies who), IP is the postal address (where, can change when you move).

## How to view

| OS / device | Command |
|-------------|---------|
| Windows | `ipconfig /all` (Physical Address), `getmac /v`, `Get-NetAdapter` |
| Linux | `ip link show` (`link/ether`), `ip addr`, `cat /sys/class/net/eth0/address` |
| macOS | `ifconfig en0` (`ether`) |
| Cisco switch | `show interfaces`, `show mac address-table` |
| Neighbors' MACs | `arp -a`, `ip neigh` |

Change (spoof) a MAC on Linux:
```
sudo ip link set dev eth0 down
sudo ip link set dev eth0 address 02:11:22:33:44:55
sudo ip link set dev eth0 up
```

## MAC randomization

Modern OSes (iOS 14+, Android 10+, Windows 10/11, macOS) use **random, locally administered MAC addresses** for Wi-Fi to prevent tracking by hotspots and retailers:
- **Per-network** (private Wi-Fi address): stable random MAC per SSID.
- **Per-scan**: random MAC in probe requests.
- Some modes rotate periodically.

Side-effects: breaks MAC-based DHCP reservations, captive portals, MAC filtering/NAC and parental controls. Admins can ask users to disable it for the corporate SSID or use 802.1X instead.

## MAC address spoofing and security

- MACs are easily changed, so **MAC filtering is weak security**.
- **MAC flooding**: attacker floods fake source MACs to fill the switch CAM table, causing the switch to flood traffic like a hub (sniffing). Defense: **port security** (max MACs per port, sticky MACs).
- MAC spoofing to bypass captive portals/filters. Defense: 802.1X authentication.

## Real-world example

`ipconfig /all` on a laptop shows `Physical Address: 3C-A9-F4-12-34-56`. OUI `3C-A9-F4` is Intel, so the Wi-Fi card is Intel. On a VM in Hyper-V you might see `00-15-5D-...` (Microsoft OUI), on VMware `00-50-56-...`, Docker containers `02-42-...` (locally administered).

## Key points to remember

- 48 bits, 12 hex digits, 6 bytes. First 24 bits = **OUI** (vendor, assigned by IEEE), last 24 bits = device.
- First octet LSB (I/G): 0 unicast, 1 multicast. Second LSB (U/L): 0 universal, 1 local.
- Broadcast = `FF:FF:FF:FF:FF:FF`. IPv4 multicast MAC prefix `01:00:5E`, IPv6 `33:33`.
- MAC = L2, local, flat, rewritten at each router hop. IP = L3, end-to-end, hierarchical.
- View: `ipconfig /all`, `getmac`, `ip link`, `show mac address-table`.
- Switches learn MACs from **source** addresses and forward on **destination** addresses.
- **MAC randomization** gives locally administered addresses (2/6/A/E as the second hex digit).
- Defend against MAC flooding with **port security**; MAC filtering alone is not security.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
