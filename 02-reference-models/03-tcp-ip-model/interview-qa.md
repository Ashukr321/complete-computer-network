# TCP/IP Model — Interview Questions & Answers

## Basic

### Q1. What are the layers of the TCP/IP model?
RFC 1122 defines 4: **Application, Transport, Internet, Link**. Many textbooks use 5: Application, Transport, Network, Data Link, Physical. Both are correct — state which version you use.

### Q2. What is the PDU at each layer?
Application = data/message, Transport = segment (TCP) or datagram (UDP), Internet = packet, Link = frame, Physical = bits.

### Q3. Give two protocols for each layer.
- Application: HTTP, DNS, SMTP, FTP, SSH, DHCP
- Transport: TCP, UDP (also QUIC, SCTP)
- Internet: IPv4, IPv6, ICMP, IGMP
- Link: Ethernet, Wi-Fi (802.11), PPP, ARP

### Q4. What is encapsulation?
As data moves down the stack, each layer wraps the payload from the layer above with its own header (and the link layer adds a trailer, the FCS). The receiver decapsulates in reverse, using fields like EtherType, IP Protocol number and port number to pass data to the correct upper-layer handler.

### Q5. Which addresses are used at which layer?
Port numbers (16-bit) at Transport identify processes; IP addresses (32-bit IPv4 / 128-bit IPv6) at Internet identify hosts; MAC addresses (48-bit) at Link identify interfaces on the local segment.

## Intermediate

### Q6. Compare OSI and TCP/IP.
| | OSI | TCP/IP |
|---|---|---|
| Layers | 7 | 4/5 |
| Developed | Model first (ISO) | Protocols first (DARPA/IETF) |
| Use | Reference/teaching | Real Internet |
| Session/Presentation | Separate | Inside Application |
| Network layer | Connection-oriented and connectionless | Connectionless (IP) |

### Q7. Where do TLS, ARP and ICMP fit?
- **TLS**: between Transport and Application; in TCP/IP it's treated as Application (OSI often says presentation/session).
- **ARP**: resolves IP to MAC, used by the Internet layer but carried directly in Ethernet frames (EtherType 0x0806) — usually placed in Link.
- **ICMP**: Internet layer helper protocol, carried inside IP (protocol 1).

### Q8. Why do MAC addresses change at each hop while IP addresses do not?
The Link layer is only responsible for the **local** hop: each router strips the incoming frame and builds a new one with its own MAC as source and the next hop's MAC as destination. The IP header carries **end-to-end** addresses (unchanged except TTL/checksum, and NAT rewriting at the edge).

### Q9. TCP vs UDP — when do you use which?
TCP: reliable, ordered, connection-oriented, flow and congestion control (web, email, file transfer, SSH). UDP: no connection, no retransmission, 8-byte header, low latency (DNS, VoIP, gaming, streaming, DHCP, QUIC builds reliability on top of UDP).

### Q10. Why did TCP/IP win over OSI?
It was implemented and free (BSD Unix shipped it in the early 1980s), ARPANET switched to it on 1 Jan 1983, it was simpler, and the IETF "rough consensus and running code" process moved faster than ISO standardization. OSI survives mostly as vocabulary.

## Advanced

### Q11. Walk through what happens at each layer when you type a URL and press Enter.
Application: DNS resolution, then HTTP request built (TLS encrypts it). Transport: TCP handshake to port 443, data segmented, src ephemeral port added. Internet: IP packet with src/dst IP, routed via default gateway; NAT rewrites the source. Link: ARP for the gateway MAC, Ethernet/Wi-Fi frame with FCS. Physical: bits on the wire/radio. The server decapsulates, responds with HTML, and the browser makes further requests for sub-resources.

### Q12. A user can ping 8.8.8.8 but cannot open websites. Which layer would you suspect?
Internet/Link layers work (ping uses ICMP over IP). Suspect **Application** (DNS failure — test `nslookup google.com`, then try a site by IP) or **Transport** (firewall blocking TCP 80/443 — test `curl -v https://...` or `Test-NetConnection host -Port 443`). Also check proxy settings and MTU issues (large TLS packets dropped while small pings pass).

### Q13. How does HTTP/3 fit into the TCP/IP model?
HTTP/3 runs over **QUIC**, which runs over **UDP** at the Transport layer. QUIC implements reliability, streams, congestion control and TLS 1.3 itself in user space, avoiding TCP head-of-line blocking. The Internet and Link layers are unchanged — showing the benefit of layering.

### Q14. What is the overhead of encapsulation for a 1-byte TCP payload over Ethernet?
Ethernet header 14 + FCS 4 + IPv4 20 + TCP 20 = 58 bytes, but Ethernet's minimum payload is 46 bytes, so the frame is padded to 64 bytes (plus 8-byte preamble/SFD and 12-byte interframe gap on the wire). This is why tiny packets are inefficient and why Nagle's algorithm batches small writes.

### Q15. How is fragmentation handled in TCP/IP, and why avoid it?
IPv4 routers can fragment packets larger than the link MTU (unless DF bit set); reassembly happens only at the destination. IPv6 routers never fragment — only the source does, using Path MTU Discovery (ICMPv6 "Packet Too Big"). Avoid fragmentation because losing one fragment loses the whole packet, and firewalls often drop fragments. TCP avoids it by negotiating MSS (typically 1460 on Ethernet).
