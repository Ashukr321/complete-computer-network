# DHCP (Dynamic Host Configuration Protocol)

> Application Layer (OSI Layer 7) · Topic 11

## Definition

**DHCP** is an application-layer protocol that automatically assigns IP configuration to hosts on a network: **IP address, subnet mask, default gateway, DNS servers**, lease time and other options. It runs over **UDP**, server on **port 67**, client on **port 68**. Defined in **RFC 2131** (options in RFC 2132). It evolved from **BOOTP** (RFC 951) and keeps its message format. DHCPv6 (RFC 8415) uses UDP 546/547.

## Why DHCP

- Manual configuration of hundreds of devices is slow and error-prone (duplicate IPs, typos).
- Laptops/phones move between networks and need a new config each time.
- Addresses are **leased** and reclaimed, so a pool can serve more devices than addresses (if not all online at once).

## How it works: DORA

| Step | Message | Direction | Src IP:port | Dst IP:port | Purpose |
|------|---------|-----------|-------------|-------------|---------|
| 1 | **Discover** | Client -> all | `0.0.0.0:68` | `255.255.255.255:67` (broadcast) | "Is there a DHCP server?" Includes client MAC (chaddr) |
| 2 | **Offer** | Server -> client | `server:67` | client offered IP or broadcast `:68` | Offers an IP (yiaddr), mask, gateway, DNS, lease |
| 3 | **Request** | Client -> all | `0.0.0.0:68` | `255.255.255.255:67` (broadcast) | Accepts one offer (server identifier option); broadcast so other servers withdraw their offers |
| 4 | **Ack** | Server -> client | `server:67` | client `:68` | Confirms the lease; client may now use the IP |

After the ACK the client usually sends a **gratuitous ARP** / ARP probe to make sure no one else uses the IP; if a conflict is found it sends **DHCPDECLINE**.

Other messages:

| Message | Meaning |
|---------|---------|
| **DHCPNAK** | Server refuses the request (e.g. client moved to another subnet); client restarts DORA |
| **DHCPDECLINE** | Client found the address already in use |
| **DHCPRELEASE** | Client gives the IP back (`ipconfig /release`) |
| **DHCPINFORM** | Client already has an IP and only wants other options |

The client and server use the **broadcast flag** and the **transaction ID (xid)** to match messages, because the client has no IP yet.

## Lease, renewal and rebinding

| Timer | Default | What happens |
|-------|---------|--------------|
| **Lease time** | Set by admin (e.g. 8 h, 1 day, 8 days for Windows Server) | Time the client may use the IP |
| **T1 (renewal)** | **50%** of lease | Client sends a **unicast** DHCPREQUEST to the original server to renew |
| **T2 (rebinding)** | **87.5%** of lease | If no reply, client **broadcasts** DHCPREQUEST to any server |
| Expiry | 100% | Client must stop using the IP and restart DORA |

Renewal skips Discover/Offer: it is just Request + Ack.

## DHCP relay agent

DHCP Discover is a broadcast and routers do **not** forward broadcasts. A **relay agent** (often the router/L3 switch interface, `ip helper-address` on Cisco) receives the broadcast on the client subnet and forwards it as **unicast** to the DHCP server on another subnet. It fills in **giaddr** (gateway IP address) so the server knows which subnet/pool to allocate from. Option 82 can add circuit/port info.

```
interface Vlan10
 ip address 10.10.10.1 255.255.255.0
 ip helper-address 10.0.0.5
```

## Allocation types

| Type | Description | Use |
|------|-------------|-----|
| **Dynamic** | IP leased from a pool for a time, can change | PCs, phones, guests |
| **Automatic** | Permanent IP from pool, assigned on first lease | Rare |
| **Manual / reservation** (static DHCP) | Server always gives the same IP to a given MAC | Printers, servers, cameras |
| **Static (no DHCP)** | Configured by hand on the device | Routers, DHCP/DNS servers themselves |

### Static vs dynamic IP

| | Static | Dynamic (DHCP) |
|---|---|---|
| Config | Manual | Automatic |
| Address changes | Never | May change after lease |
| Errors | Typos, duplicates | Centrally managed |
| Best for | Servers, network gear | Clients, mobile devices |

## APIPA

If a Windows (or other OS) client gets no DHCP response, it self-assigns a **link-local** address from **169.254.0.0/16** (Automatic Private IP Addressing, RFC 3927), after ARP-checking it is unused. It can only talk to other hosts on the same link, has no gateway, and keeps retrying DHCP. Seeing `169.254.x.x` means **DHCP failed**.

## Security: starvation and rogue DHCP

| Attack | How | Mitigation |
|--------|-----|-----------|
| **DHCP starvation** | Attacker floods Discovers with spoofed MACs (e.g. Yersinia, Gobbler) to exhaust the pool; legit clients get nothing | **Port security** (limit MACs per port), DHCP snooping rate-limit |
| **Rogue DHCP server** | Attacker runs a server and hands out its own IP as gateway/DNS, becoming a man-in-the-middle | **DHCP snooping**: only trusted ports (toward real server) may send Offer/Ack |

DHCP snooping also builds a binding table (MAC-IP-port-VLAN) used by **Dynamic ARP Inspection** and **IP Source Guard**.

## Real-world example

Your laptop joins office Wi-Fi: it broadcasts Discover, the access switch's VLAN interface relays it to the central Windows DHCP server, the server picks `10.20.5.37/24` from the VLAN 20 scope with gateway `10.20.5.1` and DNS `10.0.0.10`, lease 8 hours. After 4 hours the laptop silently renews by unicast.

Commands:
```
ipconfig /all            # see DHCP server, lease obtained/expires
ipconfig /release
ipconfig /renew
sudo dhclient -v eth0    # Linux (or nmcli / networkd)
```

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Zero-touch configuration, no duplicate IPs | DHCP server is a single point of failure (use failover/split scopes) |
| Central change of DNS/gateway for all clients | Unauthenticated by default: rogue servers, starvation |
| Efficient address reuse via leases | Address may change, bad for servers |
| Works across subnets with relay agents | Needs relay configuration on every routed subnet |

## Key points to remember

- DORA: **Discover (bcast) -> Offer -> Request (bcast) -> Ack**. UDP **67 server, 68 client**.
- Client source IP during DORA is `0.0.0.0`, destination `255.255.255.255`.
- Renew at **T1 = 50%** (unicast to same server), rebind at **T2 = 87.5%** (broadcast), expire at 100%.
- NAK = restart; DECLINE = IP conflict; RELEASE = give back.
- Relay agent (`ip helper-address`) converts broadcast to unicast and sets **giaddr**.
- `169.254.x.x` = **APIPA** = DHCP failed.
- Defend with **DHCP snooping** (trusted ports) and **port security**.
- DHCP options: 1 subnet mask, 3 router, 6 DNS, 15 domain name, 51 lease time, 53 message type, 54 server identifier, 66/67 PXE boot, 82 relay info.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
