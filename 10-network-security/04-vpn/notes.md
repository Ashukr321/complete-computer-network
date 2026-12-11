# VPN (Virtual Private Network)

> Network Security · Topic 4

## Definition

A **VPN (Virtual Private Network)** creates a secure, private logical network on top of a shared or public network (usually the Internet). It does this by **tunneling** (encapsulating one packet inside another), **encrypting** the inner packet, and **authenticating** both ends, so that traffic between two endpoints behaves as if it were on a private link.

Three building blocks:

| Building block | What it provides | Typical mechanism |
|---|---|---|
| Tunneling / encapsulation | Carries private (inner) packets across the public network | IPsec ESP, GRE, UDP encapsulation, TLS |
| Encryption | Confidentiality of the inner packet | AES-GCM, ChaCha20-Poly1305 |
| Authentication and integrity | Proves who the peers are and that data was not altered | Certificates, pre-shared keys, IKE, HMAC / AEAD tags |

## How it works

1. **Client initiates** a connection to the VPN gateway/server (e.g. UDP 500/4500 for IPsec IKE, UDP 1194 for OpenVPN, UDP 51820 for WireGuard, TCP 443 for SSL VPN).
2. **Mutual authentication**: peers prove identity using certificates, pre-shared keys (PSK), or username/password + MFA (often via RADIUS/LDAP).
3. **Key exchange**: a fresh session key is agreed (Diffie-Hellman / ECDH), giving perfect forward secrecy.
4. **Tunnel is established**: the client gets a virtual interface (e.g. `tun0`, `wg0`) and an internal IP address from the VPN pool; routes are installed.
5. **Encapsulation**: each original IP packet (inner header + payload) is encrypted and wrapped inside a new outer header addressed to the VPN gateway.
6. **Transit**: the ISP and Internet only see outer header traffic between client and gateway; the inner destination and content are hidden.
7. **Decapsulation**: the gateway verifies integrity, decrypts, and forwards the inner packet to the private network (or the Internet, for consumer VPNs).
8. **Return traffic** follows the reverse path; keys are rekeyed periodically; the tunnel is torn down on disconnect or timeout.

## Key concepts / types

### VPN deployment types

| Type | Connects | Who initiates | Typical use |
|---|---|---|---|
| Remote-access (client-to-site) | Single user device to a corporate network | User's VPN client | Work from home, travelling employees |
| Site-to-site | Whole network to whole network (router/firewall to router/firewall) | Gateways, always-on | Branch office to HQ, on-prem to cloud VPC |
| Client-to-site (synonym in many texts) | Same as remote-access; some texts distinguish it as client software terminating at a site gateway | Client | Same as above |
| Consumer / commercial VPN | User device to provider's server, then Internet | User app | Privacy on public Wi-Fi, geo-shifting |

Site-to-site variants: **intranet** (same company sites) and **extranet** (partner companies).

### VPN protocols

| Protocol | Layer | Transport / ports | Crypto / notes | Status |
|---|---|---|---|---|
| IPsec (IKEv2 + ESP) | L3 (Network) | IKE: UDP 500, NAT-T: UDP 4500, ESP: IP protocol 50, AH: protocol 51 | RFC 4301 (architecture), RFC 4303 (ESP), RFC 7296 (IKEv2). Transport and tunnel modes | Standard for site-to-site |
| L2TP/IPsec | L2 tunnel inside IPsec | UDP 1701 (inside IPsec), UDP 500/4500 | L2TP (RFC 2661 / RFC 3931) has no encryption itself; relies on IPsec | Legacy but still built into OSes |
| PPTP | L2 (PPP over GRE) | TCP 1723 + GRE (protocol 47) | MS-CHAPv2 + MPPE (RC4); broken | **Deprecated, insecure** |
| OpenVPN | Uses TLS for control channel | UDP 1194 default, or TCP 443 | Open source, OpenSSL-based, very configurable | Widely used |
| WireGuard | L3 | UDP (51820 commonly) | Noise protocol framework, Curve25519, ChaCha20-Poly1305, ~4k lines of code, in Linux kernel since 5.6 | Modern, fast |
| SSL/TLS VPN | L4-L7 | TCP 443 (and DTLS over UDP) | Clientless (browser portal) or thin client (e.g. AnyConnect, GlobalProtect) | Common for remote access; passes most firewalls |

### IPsec modes

| Mode | What is encrypted | New IP header? | Typical use |
|---|---|---|---|
| Transport | Only the payload | No, original header kept | Host-to-host |
| Tunnel | Entire original IP packet | Yes, new outer header | Gateway-to-gateway (site-to-site VPN) |

AH (Authentication Header) gives integrity only and breaks with NAT; ESP gives encryption + integrity and is what VPNs use in practice.

### Split tunneling

| Mode | Behaviour | Pros | Cons |
|---|---|---|---|
| Full tunnel | All traffic goes through VPN (default route `0.0.0.0/0` via tunnel) | Central inspection, consistent policy | More bandwidth on HQ, higher latency for Internet apps |
| Split tunnel | Only corporate prefixes (e.g. `10.0.0.0/8`) go through VPN; Internet goes direct | Saves VPN bandwidth, faster for SaaS/video | Device is exposed to Internet unfiltered; potential data leakage |
| Inverse split tunnel | Everything via VPN except listed destinations (e.g. Zoom, Teams) | Balance of both | More complex rules |

### VPN vs Proxy

| Aspect | VPN | Proxy |
|---|---|---|
| OSI layer | L3 (IPsec, WireGuard) or L4+ (TLS VPN) | Application (HTTP proxy) or session-ish (SOCKS5) |
| Scope | All traffic of the device/OS (all apps) | Only apps configured to use it |
| Encryption | Yes, always (tunnel is encrypted) | Not inherently (HTTP proxy is clear text; HTTPS is end-to-end only) |
| Authentication | Strong mutual auth | Optional |
| Hides IP from destination | Yes | Yes |
| Speed | Some overhead (encryption, encapsulation) | Usually lighter |
| Typical use | Secure remote access, privacy on untrusted networks | Caching, content filtering, simple IP masking, web scraping |

## Real-world example

An employee at home connects with the company's IKEv2 / SSL VPN client. After MFA, the laptop receives IP `10.8.0.25` and a route for `10.0.0.0/8` (split tunnel). When the laptop opens `http://intranet.corp.local` (`10.1.2.3`), the packet `10.8.0.25 -> 10.1.2.3` is encrypted and wrapped inside `203.0.113.7 (home public IP) -> 198.51.100.10 (VPN gateway)`. The home ISP sees only encrypted UDP 4500 packets to the gateway. YouTube traffic goes directly to the Internet because of split tunneling.

Site-to-site example: an AWS Site-to-Site VPN connects a VPC to an on-prem firewall using two IPsec tunnels (for redundancy) with BGP running over them.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Confidentiality and integrity on untrusted networks | Encryption + encapsulation overhead (lower MTU, more CPU, extra latency) |
| Cheap compared to leased lines / MPLS | Single gateway can be a bottleneck / single point of failure |
| Remote access to internal resources | Implicit trust once connected (flat network) - zero trust (ZTNA) addresses this |
| Hides user IP and traffic from ISP / local Wi-Fi | Can be blocked by firewalls (PPTP/IPsec more than TLS on 443) |
| Standards-based interoperability (IPsec) | Consumer VPN provider can see your traffic - you shift trust, not remove it |

## Key points to remember

- VPN = **tunneling + encryption + authentication**.
- Remote-access (client-to-site) vs site-to-site.
- IPsec: IKE UDP 500, NAT-T UDP 4500, ESP = IP protocol 50, AH = protocol 51. Tunnel mode for gateways, transport mode for hosts.
- OpenVPN default UDP 1194; WireGuard default UDP 51820; SSL VPN TCP 443; PPTP TCP 1723 + GRE (47); L2TP UDP 1701.
- PPTP is broken (MS-CHAPv2) - never use. L2TP alone has no encryption.
- WireGuard: small codebase, fixed modern crypto (Curve25519, ChaCha20-Poly1305, BLAKE2s), in Linux kernel 5.6+.
- Split tunneling = only some traffic via VPN.
- Encapsulation adds headers -> reduces effective MTU (typical tunnel MTU around 1400-1420) -> watch for fragmentation and MSS clamping.
- VPN encrypts all device traffic at L3; a proxy is per-application and not necessarily encrypted.
- Modern trend: ZTNA / SASE replacing traditional "connect then trust everything" VPNs.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
