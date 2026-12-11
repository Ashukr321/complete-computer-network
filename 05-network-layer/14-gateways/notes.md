# Gateways

> Network Layer (OSI Layer 3) · Topic 14

## Definition

A **gateway** is a network node that acts as the **entry and exit point between two networks**, often networks that use **different protocols, formats or architectures**. In its classic sense a gateway is a **protocol converter**: it can translate between dissimilar systems and therefore may operate at **any layer, up to Layer 7**. In everyday IP networking, "gateway" usually means the **default gateway** — the router a host sends traffic to when the destination is not on its local subnet.

## How it works

### Generic gateway (protocol translation)

1. Receives data from network A in protocol/format A.
2. Decapsulates up to the layer needed to understand it.
3. Translates addressing, protocol, data format, encoding or security (e.g. SIP to PSTN signalling, Modbus to MQTT, SMTP to proprietary mail).
4. Re-encapsulates in protocol B and forwards to network B.
5. Often also applies security, logging, NAT or access control as the network's boundary point.

### Default gateway (IP hosts)

1. Host wants to send to destination IP `D`.
2. It applies its **subnet mask**: is `D` on my local subnet?
   - **Yes** → ARP for `D`'s MAC and send directly.
   - **No** → send to the **default gateway** (route `0.0.0.0/0`): ARP for the **gateway's MAC**, frame destination MAC = gateway, IP destination = `D` (unchanged).
3. The gateway router looks up its routing table and forwards toward `D` (home routers also perform NAT).
4. Without a default gateway (or with a wrong one), the host can only talk to its own subnet.

The default gateway is usually assigned by **DHCP (option 3, Router)** or configured statically; in IPv6 it is learned from **Router Advertisements** (link-local `fe80::` address).

### Commands

| OS | Command | What you see |
|---|---|---|
| Windows | `ipconfig` | `Default Gateway . . . : 192.168.1.1` |
| Windows | `route print` / `Get-NetRoute -DestinationPrefix 0.0.0.0/0` | Route `0.0.0.0  0.0.0.0  192.168.1.1` |
| Linux | `ip route` / `ip route show default` | `default via 192.168.1.1 dev eth0` |
| Linux | `sudo ip route add default via 10.0.0.1` | Set default gateway |
| macOS | `netstat -rn` / `route -n get default` | Gateway line |
| Cisco | `ip default-gateway 10.0.0.1` (L2 switch) / `ip route 0.0.0.0 0.0.0.0 10.0.0.1` (router) | |

## Key concepts / types

| Type | What it does | Example |
|---|---|---|
| **Network / default gateway** | Connects a LAN to other networks/Internet; routes IP traffic | Home Wi-Fi router, enterprise core router, VPC Internet Gateway / NAT Gateway in AWS |
| **Protocol gateway** | Converts between different protocols | IPv4–IPv6 translator (NAT64), SNA–TCP/IP, Modbus RTU to Modbus TCP |
| **Cloud / storage gateway** | Connects on-prem apps to cloud services, translating protocols | AWS Storage Gateway (NFS/SMB/iSCSI to S3), Azure on-premises data gateway |
| **API gateway** | Single entry point for microservices; routing, auth, rate limiting, request/response transformation, aggregation | Kong, AWS API Gateway, Apigee, NGINX, Spring Cloud Gateway |
| **IoT gateway** | Aggregates sensor data from Zigbee, BLE, LoRa, Modbus and forwards via IP (MQTT/HTTP); edge processing, security | AWS IoT Greengrass device, industrial edge boxes |
| **VoIP / media gateway** | Converts between VoIP (SIP/RTP) and the PSTN (analog/ISDN/SS7), codec transcoding | Cisco ISR voice gateway, analog telephone adapter (ATA) |
| **Email gateway** | Sits at the mail perimeter: spam/malware filtering, DLP, encryption, protocol conversion | Proofpoint, Mimecast, Microsoft Defender for Office 365 |
| **Payment gateway** | Connects merchant sites to card networks/banks (application level) | Razorpay, Stripe |
| **VPN gateway** | Terminates VPN tunnels between sites or remote users | IPsec site-to-site gateway |
| **Residential gateway** | Combined modem, router, switch, Wi-Fi AP, NAT, firewall | ISP-provided home router |

### Gateway vs router vs bridge vs switch (and hub)

| Feature | Hub | Bridge | Switch | Router | Gateway |
|---|---|---|---|---|---|
| OSI layer | 1 | 2 | 2 (L3 switches also 3) | 3 | Any, often 4–7 (can span all) |
| Addresses used | None | MAC | MAC | IP | Protocol-specific (IP, ports, URLs, phone numbers) |
| Function | Repeats bits to all ports | Connects two LAN segments, filters by MAC | Multi-port bridge, forwards frames per MAC table | Forwards packets between networks using routing table | Translates between different protocols/architectures |
| Connects | Same network | Same protocol LAN segments | Devices in same LAN/VLAN | Different IP networks using same protocol suite | Dissimilar networks |
| Collision domain | One for all ports | Per port/segment | Per port | Per port | Per port |
| Broadcast domain | One | One | One per VLAN | Separates (each interface) | Separates |
| Protocol conversion | No | No | No | No (except NAT, encapsulation) | Yes |
| Intelligence | None | Low | Medium | High | Highest |

Rule of thumb: **every router can act as a (default) gateway, but not every gateway is a router** — a gateway's defining feature is translation between different networks/protocols.

## Real-world example

Your laptop gets `IP 192.168.1.25/24, gateway 192.168.1.1, DNS 192.168.1.1` from the home router via DHCP. Opening `google.com` sends packets to MAC of 192.168.1.1; the residential gateway performs NAT to its public IP and routes them to the ISP. At work, the same request may pass through an **API gateway** when calling internal microservices, an **email gateway** filters inbound mail, and in AWS a subnet's route table has `0.0.0.0/0 → igw-xxxx` (Internet Gateway) or `→ nat-xxxx` (NAT Gateway for private subnets).

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Connects incompatible networks/protocols | Protocol translation adds latency and processing load |
| Central point for security, filtering, logging | Single point of failure (use VRRP/HSRP redundancy) |
| Hides internal complexity (API gateway, NAT) | Can become a bottleneck |
| Enables Internet access for whole LAN | Complex to configure and maintain |

## Key points to remember

- Gateway = entry/exit point between networks; classic meaning = protocol converter at any layer.
- Default gateway = router used for destinations outside the local subnet (route 0.0.0.0/0); usually the first or last usable IP, given by DHCP option 3.
- Host decides local vs remote using its subnet mask; for remote, frame goes to gateway MAC, IP destination unchanged.
- Wrong/missing gateway → local subnet works, Internet does not.
- Check with `ipconfig`, `route print`, `ip route`.
- Types: network, protocol, cloud/storage, API, IoT, VoIP, email, VPN, payment.
- Hub L1, bridge/switch L2, router L3, gateway up to L7 with translation.
- Redundancy: first-hop redundancy protocols HSRP (Cisco), VRRP (RFC 5798), GLBP.
- Reference: [Wikipedia – Gateway (telecommunications)](https://en.wikipedia.org/wiki/Gateway_(telecommunications)), [Wikipedia – Default gateway](https://en.wikipedia.org/wiki/Default_gateway).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
