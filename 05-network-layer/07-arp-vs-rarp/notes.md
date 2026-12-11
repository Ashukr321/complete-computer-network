# ARP vs RARP

> Network Layer (OSI Layer 3) · Topic 7

## Definition

- **ARP (Address Resolution Protocol)**, **RFC 826**: resolves a known **IPv4 address** to its **MAC (hardware) address** on the local network segment, so a frame can be delivered.
- **RARP (Reverse ARP)**, **RFC 903**: the opposite; a diskless host that knows only its **MAC address** asks a RARP server for its **IP address**. It is **obsolete**, replaced by **BOOTP** and then **DHCP**.

ARP works between Layer 2 and Layer 3 (often called a "Layer 2.5" protocol). It is carried directly in Ethernet frames with **EtherType 0x0806** (RARP uses **0x8035**); it is not inside IP.

IPv6 does not use ARP: it uses **NDP (Neighbor Discovery Protocol)**, ICMPv6 Neighbor Solicitation/Advertisement over multicast.

## Why ARP is needed

IP routing decides the **next hop IP** (destination host if local, else the default gateway). But Ethernet delivers frames by **MAC address**. ARP fills that gap. Note: for a remote destination, the host ARPs for the **gateway's** MAC, not the remote host's.

## How ARP works (step-by-step)

Host A `192.168.1.10` (MAC `AA:AA:AA:AA:AA:AA`) wants to send to B `192.168.1.20`.

1. A checks its **ARP cache**. Miss.
2. A broadcasts an **ARP Request**: Ethernet dst `FF:FF:FF:FF:FF:FF`, "Who has 192.168.1.20? Tell 192.168.1.10" (opcode 1, target MAC 00:00:00:00:00:00).
3. Every host in the broadcast domain receives it. Only B, whose IP matches, responds. B also caches A's IP-MAC from the request.
4. B sends an **ARP Reply** by **unicast** to A: "192.168.1.20 is at BB:BB:BB:BB:BB:BB" (opcode 2).
5. A stores the entry in its ARP cache and sends the IP packet in a frame to `BB:BB:...`.

## ARP packet fields (28 bytes for IPv4 over Ethernet)

| Field | Size | Value for Ethernet/IPv4 |
|-------|------|-------------------------|
| Hardware type (HTYPE) | 2 B | 1 = Ethernet |
| Protocol type (PTYPE) | 2 B | 0x0800 = IPv4 |
| HLEN | 1 B | 6 |
| PLEN | 1 B | 4 |
| Operation | 2 B | 1 request, 2 reply (3/4 RARP request/reply) |
| Sender MAC (SHA) | 6 B | |
| Sender IP (SPA) | 4 B | |
| Target MAC (THA) | 6 B | zeros in request |
| Target IP (TPA) | 4 B | |

## ARP cache

- Stores IP -> MAC mappings to avoid broadcasting for every packet.
- **Dynamic** entries age out (Windows ~15–45 s reachable time per NDP-style logic, Linux tens of seconds to minutes via neighbor state machine, Cisco routers **4 hours**).
- **Static** entries are added manually and never expire.

| OS | View | Add static | Clear |
|----|------|------------|-------|
| Windows | `arp -a` | `arp -s 192.168.1.1 aa-bb-cc-dd-ee-ff` | `arp -d *` / `netsh interface ip delete arpcache` |
| Linux | `ip neigh` (or `arp -n`) | `ip neigh add 192.168.1.1 lladdr aa:bb:cc:dd:ee:ff dev eth0` | `ip neigh flush all` |
| Cisco | `show ip arp` | `arp 192.168.1.1 aabb.ccdd.eeff arpa` | `clear arp-cache` |

## Special ARP types

| Type | What | Use |
|------|------|-----|
| **Gratuitous ARP** | Host sends an ARP (request or reply) for **its own IP**, broadcast, without being asked | Detect duplicate IP, update neighbors' caches after MAC change or failover (VRRP/HSRP, NIC teaming, VM migration) |
| **ARP probe** | Request with sender IP 0.0.0.0 for a candidate IP (RFC 5227) | Address conflict detection before using an IP (DHCP, APIPA) |
| **Proxy ARP** | A router answers ARP requests for hosts on another network with **its own MAC** | Hosts with wrong/missing gateway or mask can still reach remote hosts; mostly disabled today |
| **Inverse ARP (InARP)** | Find IP from a known DLCI (Frame Relay) | Legacy WANs |
| **Reverse ARP (RARP)** | Find own IP from own MAC | Obsolete diskless boot |

## ARP spoofing / poisoning

ARP has **no authentication**, and hosts accept unsolicited replies. An attacker sends forged ARP replies "192.168.1.1 is at ATTACKER-MAC" to victims (and "victim is at ATTACKER-MAC" to the gateway), so traffic flows through the attacker: **man-in-the-middle**, session hijacking, or DoS. Tools: `arpspoof`, Ettercap, Bettercap.

Defenses:
- **Dynamic ARP Inspection (DAI)** on switches, validating ARP against the **DHCP snooping** binding table.
- Static ARP entries for critical hosts (gateway).
- Encryption (TLS, SSH, VPN) so intercepted traffic is useless.
- Detection: `arpwatch`, IDS alerts on duplicate MACs for the gateway IP.

## RARP

1. Diskless workstation boots knowing only its NIC's MAC.
2. Broadcasts a RARP request: "My MAC is X, what is my IP?" (EtherType 0x8035, opcode 3).
3. A RARP server on the **same segment** looks up its MAC-to-IP table and replies (opcode 4).

### Why RARP was replaced

| Limitation of RARP | BOOTP / DHCP fix |
|--------------------|------------------|
| Works at Layer 2, cannot cross routers (needs a server per subnet) | BOOTP/DHCP run over UDP/IP and use **relay agents** |
| Returns **only an IP address** (no mask, gateway, DNS, boot file) | BOOTP gives mask, gateway, boot server/file; DHCP adds all options |
| Static manual table of MAC -> IP | DHCP pools with leases and dynamic allocation |

## ARP vs RARP comparison

| Feature | ARP | RARP |
|---------|-----|------|
| Full form | Address Resolution Protocol | Reverse Address Resolution Protocol |
| RFC | 826 | 903 |
| Resolves | IP -> MAC | MAC -> IP |
| Used by | Every IPv4 host for every local delivery | Diskless hosts at boot (historical) |
| EtherType | 0x0806 | 0x8035 |
| Opcodes | 1 request, 2 reply | 3 request, 4 reply |
| Request | Broadcast | Broadcast |
| Reply | Unicast | Unicast |
| Server needed | No, target host answers itself | Yes, RARP server |
| Status | In use (IPv4); IPv6 uses NDP | Obsolete, replaced by BOOTP/DHCP |

## Real-world example

You `ping 8.8.8.8` from 192.168.1.10. The route says next hop is the gateway 192.168.1.1. `arp -a` shows no entry, so the PC broadcasts "who has 192.168.1.1", the router replies with its MAC, and all subsequent packets to the Internet go in frames addressed to the router's MAC. In Wireshark use the filter `arp`.

## Advantages / Disadvantages (ARP)

| Advantages | Disadvantages |
|------------|---------------|
| Automatic, zero configuration | No authentication: spoofing/MITM |
| Caching keeps overhead low | Broadcasts load large flat networks |
| Simple and universal for IPv4 | Only within a broadcast domain |

## Key points to remember

- ARP: IP -> MAC, RFC 826, EtherType **0x0806**, request **broadcast**, reply **unicast**.
- For remote destinations, ARP resolves the **default gateway's** MAC.
- ARP cache: `arp -a`, `ip neigh`, `show ip arp`. Cisco ARP timeout 4 hours.
- **Gratuitous ARP** = announce own IP (duplicate detection, failover). **Proxy ARP** = router answers for others.
- ARP spoofing -> MITM; defend with **DAI + DHCP snooping**, static entries, encryption.
- RARP: MAC -> IP, RFC 903, EtherType 0x8035, needs a server on same LAN, only gives an IP; replaced by **BOOTP -> DHCP**.
- IPv6 replaces ARP with **NDP** (ICMPv6 NS/NA).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
