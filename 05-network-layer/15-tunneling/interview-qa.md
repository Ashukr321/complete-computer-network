# Tunneling — Interview Questions & Answers

## Basic

### Q1. What is tunneling in networking?
Tunneling is encapsulating a packet of one protocol (passenger) inside the payload of another protocol (carrier) so it can cross a network that would not otherwise carry it. The entry point adds outer headers, the exit point removes them and forwards the original packet.

### Q2. Name the three protocols involved in a tunnel.
- **Passenger**: the original packet (e.g. IPv6 or private IPv4).
- **Encapsulating**: the tunnel header (GRE, L2TP, ESP, VXLAN).
- **Carrier/delivery**: what the transit network routes (usually public IPv4 or UDP/IP).

### Q3. Is a tunnel the same as a VPN?
No. A tunnel is just encapsulation. A VPN is a tunnel plus security: encryption, integrity and authentication (e.g. IPsec, WireGuard, OpenVPN). GRE or IP-in-IP alone are tunnels with no confidentiality.

### Q4. List common tunneling protocols.
GRE (IP proto 47), IP-in-IP (4), IPsec ESP (50) / AH (51), L2TP (UDP 1701), PPTP (TCP 1723 + GRE), SSH (TCP 22), 6in4/6to4 (proto 41), Teredo (UDP 3544), VXLAN (UDP 4789), WireGuard (UDP 51820), OpenVPN (UDP/TCP 1194).

### Q5. Why is tunneling used in IPv6 transition?
Many networks were IPv4-only. Tunnels such as 6in4, 6to4 (2002::/16) and Teredo (2001::/32, over UDP for NAT traversal) wrap IPv6 packets in IPv4 so IPv6 islands can talk across IPv4 infrastructure.

## Intermediate

### Q6. Difference between IPsec transport mode and tunnel mode?
| Transport | Tunnel |
|-----------|--------|
| Protects only the payload | Protects the entire original IP packet |
| Original IP header kept | New outer IP header added |
| Host-to-host | Gateway-to-gateway (site-to-site VPN) |

### Q7. Why run GRE over IPsec instead of plain IPsec?
Classic policy-based IPsec carries only unicast IP. GRE can carry multicast and broadcast, so routing protocols like OSPF/EIGRP work over it. IPsec then adds encryption to the GRE packets. (Modern route-based VTIs reduce the need for GRE.)

### Q8. Explain SSH local, remote and dynamic forwarding.
- `ssh -L 8080:db:5432 u@bastion`: local port 8080 forwarded to db:5432 through bastion.
- `ssh -R 9000:localhost:3000 u@server`: server port 9000 forwarded back to your local port 3000.
- `ssh -D 1080 u@server`: local SOCKS proxy; any app traffic exits via server.
Add `-N` to skip opening a shell.

### Q9. What MTU problems do tunnels cause?
Outer headers consume bytes (GRE 24, IPsec ~50-73, VXLAN 50). A full 1500-byte inner packet no longer fits, causing fragmentation or drops when DF is set and ICMP "fragmentation needed" is filtered (PMTUD black hole). Fix: lower tunnel MTU (e.g. 1400) and clamp TCP MSS (e.g. 1360), or raise underlay MTU (jumbo frames for VXLAN).

### Q10. What is VXLAN and why is it used?
VXLAN (RFC 7348) tunnels Ethernet frames inside UDP (port 4789) so L2 segments can stretch over an L3 data-centre fabric. Its 24-bit VNI supports about 16 million segments vs 4094 VLANs. Endpoints are VTEPs; overhead is 50 bytes.

## Advanced

### Q11. Your GRE tunnel is up and ping works, but web pages hang on large downloads. Diagnose.
Classic MTU/PMTUD issue: small packets (ping, TCP handshake) fit, full-size segments exceed the tunnel MTU and are dropped because ICMP type 3 code 4 is blocked. Verify with `ping -f -l 1472` (Windows) or `ping -M do -s 1472` (Linux) and decrease size until it passes. Fix with `ip mtu 1400` and `ip tcp adjust-mss 1360` on the tunnel interface, or allow ICMP fragmentation-needed messages.

### Q12. How can attackers abuse tunneling, and how do you defend?
Attackers use DNS tunneling, ICMP tunneling, SSH reverse tunnels or HTTPS to exfiltrate data and build C2 channels that bypass perimeter rules. Defences: egress filtering (allow only required ports/hosts), forcing DNS through internal resolvers and detecting high-entropy/long queries, blocking outbound SSH, TLS inspection where policy allows, NGFW application identification, and monitoring for unusual long-lived sessions.

### Q13. Design remote access for 500 employees to internal apps.
Options: IPsec IKEv2 or WireGuard/SSL VPN concentrators with MFA via RADIUS/SAML, split tunnelling only for internal prefixes, posture checks, and HA pairs. Modern alternative: ZTNA (identity-aware proxy) giving per-application access instead of full network tunnels. Size for concurrent sessions and crypto throughput; log all sessions.

### Q14. Why is PPTP considered insecure?
PPTP uses MS-CHAPv2 authentication, which can be cracked to a single DES key (effectively 2^56 work), and MPPE (RC4) encryption derived from it. Compromise of the handshake exposes all traffic. It also needs GRE, which breaks through many NATs. Replace with IKEv2/IPsec, WireGuard or OpenVPN.

### Q15. A firewall allows only TCP 443 outbound. How could a legitimate user still reach an SSH server, and how would an admin detect it?
The user could run SSH over port 443 (sshd on 443, or `ProxyCommand` through an HTTP CONNECT proxy) or use a TLS-wrapped tunnel. Admins detect it through protocol identification (SSH banner on 443 lacks a TLS handshake), JA3/TLS fingerprinting, long-lived low-volume flows, and NGFW app-ID policies that allow "ssl/web-browsing" but deny "ssh" regardless of port.
