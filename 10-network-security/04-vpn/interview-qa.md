# VPN (Virtual Private Network) — Interview Questions & Answers

## Basic

### Q1. What is a VPN?
A VPN creates a secure, private logical connection over a public network (the Internet) by **tunneling** (encapsulating packets), **encrypting** them, and **authenticating** the endpoints. To the user it looks like being directly on the private network.

### Q2. What are the main types of VPN?
- **Remote-access / client-to-site**: a single user device connects to a corporate gateway.
- **Site-to-site**: two networks (routers/firewalls) are permanently connected; hosts need no client.
- Site-to-site can be **intranet** (same organization) or **extranet** (partners).
- **Consumer VPN**: a user connects to a provider's server which then forwards traffic to the Internet.

### Q3. Name common VPN protocols and their ports.
| Protocol | Ports |
|---|---|
| IPsec / IKEv2 | UDP 500, UDP 4500 (NAT-T), ESP IP protocol 50 |
| OpenVPN | UDP 1194 (default), TCP 443 possible |
| WireGuard | UDP 51820 (common default) |
| L2TP/IPsec | UDP 1701 inside IPsec |
| PPTP | TCP 1723 + GRE (protocol 47) |
| SSL VPN | TCP 443 |

### Q4. What is tunneling?
Tunneling is wrapping one packet (the inner, private packet) as the payload of another packet (outer header addressed to the tunnel endpoint). Intermediate routers only see the outer header. Tunneling alone (e.g. GRE) does not encrypt - the VPN adds encryption.

### Q5. Why is PPTP considered insecure?
PPTP uses MS-CHAPv2 for authentication and MPPE (RC4) for encryption. MS-CHAPv2 can be cracked (reducible to a single DES key search), and RC4 has known weaknesses. It also lacks strong integrity protection. It is deprecated; use IKEv2/IPsec, OpenVPN or WireGuard.

## Intermediate

### Q6. Difference between IPsec transport mode and tunnel mode?
- **Transport mode**: only the payload is protected; the original IP header is kept. Used host-to-host.
- **Tunnel mode**: the whole original IP packet is encrypted and a new outer IP header is added. Used gateway-to-gateway (site-to-site VPN) and most remote-access VPNs.

### Q7. AH vs ESP?
| | AH (protocol 51) | ESP (protocol 50) |
|---|---|---|
| Confidentiality | No | Yes |
| Integrity / auth | Yes, including outer IP header | Yes, payload only |
| Works through NAT | No (NAT changes the authenticated header) | Yes, with NAT-T (UDP 4500) |
In practice VPNs use ESP.

### Q8. What is split tunneling and what are its risks?
Split tunneling sends only corporate-destined traffic through the VPN while other traffic goes directly to the Internet. Benefits: less load on HQ, better performance for SaaS/video. Risks: Internet traffic is not inspected by corporate security, a compromised device has a direct Internet path while connected to the corporate network, and DNS leaks can occur.

### Q9. VPN vs proxy?
A VPN works at L3 (or via TLS) and tunnels **all** device traffic with encryption and strong auth. A proxy works per-application (HTTP proxy, SOCKS5), only for apps configured to use it, and does not inherently encrypt. Both hide the client IP from the destination.

### Q10. Why is WireGuard considered better than older VPNs?
- Very small codebase (around 4,000 lines) - easier to audit.
- Fixed modern cryptography (Curve25519, ChaCha20-Poly1305, BLAKE2s) - no cipher negotiation, so no downgrade attacks.
- Runs in the Linux kernel (5.6+), very fast, quick handshake (1-RTT), roams well between networks.
- Downside: static IP allocation per peer and no built-in user authentication; extras are added by products around it.

## Advanced

### Q11. Users on VPN can ping internal servers but large file transfers and some websites hang. What is the likely cause?
Classic **MTU / fragmentation** issue. Encapsulation adds 50-80 bytes, so 1500-byte packets no longer fit. If ICMP "Fragmentation Needed" messages are blocked, Path MTU Discovery fails (PMTUD black hole) - small packets work, big ones are dropped. Fix: lower the tunnel interface MTU (e.g. 1400), enable **TCP MSS clamping** on the gateway (e.g. MSS 1360), and allow ICMP type 3 code 4.

### Q12. An IPsec tunnel will not come up between two sites behind NAT. How do you troubleshoot?
- Check Phase 1 (IKE SA): matching encryption, hash, DH group, lifetime, authentication (PSK/cert), peer IDs.
- Ensure UDP 500 and UDP 4500 are allowed and NAT-T is enabled (ESP protocol 50 cannot pass NAT without it).
- Check Phase 2 (child SA): matching traffic selectors / proxy IDs (local and remote subnets) and PFS settings.
- Verify routes / policy-based rules send the interesting traffic into the tunnel and that subnets do not overlap.
- Read logs on both ends (e.g. `show crypto isakmp sa`, `show crypto ipsec sa`, `ipsec statusall`).

### Q13. Design a VPN solution for a company with 5,000 remote workers and 20 branches.
- Branches: site-to-site IPsec (or SD-WAN) with redundant tunnels to two HQ / cloud hubs, dynamic routing (BGP) over the tunnels.
- Remote users: SSL/IKEv2 VPN clusters behind a load balancer, geographically distributed, integrated with SSO + MFA (SAML/RADIUS), device posture checks.
- Use split tunneling for trusted SaaS to reduce hub load, or route Internet via a cloud security service (SASE).
- Consider ZTNA for per-application access instead of full network access.
- Monitor tunnel health, capacity, and log authentication for auditing.

### Q14. Does a VPN make you anonymous?
No. It hides your traffic from the local network / ISP and hides your IP from destination websites, but the **VPN provider** sees your source IP and destination traffic. Browser fingerprinting, cookies, logged-in accounts and DNS leaks can still identify you. A VPN moves trust from the ISP to the VPN provider.

### Q15. What is the difference between a traditional VPN and ZTNA?
A traditional VPN authenticates once and places the user on the network, often with broad access (implicit trust, lateral movement possible). **Zero Trust Network Access** authenticates and authorizes every request per application, checks device posture continuously, and never exposes the network itself - users see only the apps they are allowed to use.
