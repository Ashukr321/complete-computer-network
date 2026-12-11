# ICMP (Internet Control Message Protocol)

> Network Layer (OSI Layer 3) · Topic 9

## Definition

**ICMP (RFC 792)** is a Network-layer helper protocol used by hosts and routers to report **errors** (destination unreachable, TTL exceeded) and to perform **diagnostics/queries** (echo request/reply used by `ping`). ICMP messages are carried directly inside IP packets with **IP protocol number 1** (ICMPv6 uses Next Header **58**, RFC 4443). ICMP has no ports and provides no reliability; it does not carry application data.

## How it works

1. An event happens: a router cannot forward a packet (no route, TTL reached 0, packet too big with DF set) or a host sends a query (echo request).
2. The router/host builds an ICMP message: **Type**, **Code**, **Checksum**, and type-specific fields.
3. For **error messages**, the payload contains the **original IP header + first 8 bytes** of the offending datagram (more in ICMPv6), so the sender can identify the flow (ports).
4. The ICMP message is put in an IP packet addressed to the **source** of the original packet.
5. The source OS passes it to the relevant socket/application (e.g. TCP aborts, ping prints result).

Rules: no ICMP error is generated in response to an ICMP error, a broadcast/multicast packet, or a non-first fragment — this prevents storms.

## Key concepts / types

### ICMP header format

```text
 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+---------------+---------------+-------------------------------+
|     Type      |     Code      |           Checksum            |
+---------------+---------------+-------------------------------+
|         Rest of header (depends on type, 4 bytes)             |
|   Echo: Identifier (16) + Sequence Number (16)                |
|   Frag needed: unused (16) + Next-hop MTU (16)                |
|   Redirect: Gateway IP address (32)                           |
+---------------------------------------------------------------+
|  Data: echo payload, or original IP header + first 8 bytes    |
+---------------------------------------------------------------+
Header = 8 bytes. Encapsulated as: [IP header, Protocol=1][ICMP]
```

### Common types and codes (ICMPv4)

| Type | Name | Codes / notes | Category |
|---|---|---|---|
| 0 | Echo Reply | Code 0 — answer to ping | Query |
| 3 | Destination Unreachable | 0 Net unreachable, 1 Host unreachable, 2 Protocol unreachable, 3 Port unreachable (UDP port closed), 4 Fragmentation needed and DF set (used by PMTUD), 5 Source route failed, 9/10 Network/host administratively prohibited, 13 Communication administratively prohibited (firewall) | Error |
| 4 | Source Quench | Deprecated (RFC 6633) | Error |
| 5 | Redirect | 0 for network, 1 for host — "use a better gateway on your subnet" | Error / control |
| 8 | Echo Request | Code 0 — sent by ping | Query |
| 11 | Time Exceeded | 0 TTL exceeded in transit (traceroute), 1 Fragment reassembly time exceeded | Error |
| 12 | Parameter Problem | 0 Pointer indicates error, 1 Missing required option, 2 Bad length | Error |
| 13/14 | Timestamp Request/Reply | Rarely used | Query |

### Ping

- Sends **Type 8** Echo Request; target replies **Type 0** Echo Reply with the same identifier, sequence and data.
- Reports RTT, TTL of reply, packet loss.
- Windows: `ping -n 4 -l 1472 -f 8.8.8.8` (`-f` sets DF, `-l` size); Linux: `ping -c 4 -s 1472 -M do 8.8.8.8`.
- No reply doesn't always mean host is down — firewalls often block ICMP echo.

### Traceroute – how TTL expiry works

1. Send probe with **TTL = 1**. First router decrements TTL to 0, drops the packet and returns **ICMP Type 11 Code 0** (Time Exceeded) — revealing its IP.
2. Send with TTL = 2, 3, ... each time discovering the next hop (3 probes per hop by default, RTT shown for each).
3. Stops when the destination answers:
   - **Windows `tracert`**: probes are **ICMP Echo Requests**; destination replies with **Echo Reply (Type 0)**.
   - **Linux/Unix `traceroute`**: by default probes are **UDP** datagrams to high ports (starting at **33434**); destination answers with **ICMP Type 3 Code 3 (Port Unreachable)**. Options: `-I` (ICMP), `-T` (TCP SYN, e.g. port 443, good through firewalls).
4. `* * *` means no reply (router rate-limits or filters ICMP), not necessarily a broken path.
- `pathping` (Windows) and `mtr` (Linux) combine ping and traceroute statistics.

### ICMPv6 (RFC 4443)

ICMPv6 is essential in IPv6 — blocking it breaks the network.

| Type | Name |
|---|---|
| 1 | Destination Unreachable |
| 2 | Packet Too Big (PMTUD; IPv6 routers never fragment) |
| 3 | Time Exceeded |
| 4 | Parameter Problem |
| 128 / 129 | Echo Request / Echo Reply |
| 133 / 134 | Router Solicitation / Router Advertisement (NDP, SLAAC) |
| 135 / 136 | Neighbor Solicitation / Neighbor Advertisement (NDP — replaces ARP, also DAD) |
| 137 | Redirect |
| 130–132, 143 | MLD (multicast listener) queries/reports |

**NDP (Neighbor Discovery Protocol, RFC 4861)** uses ICMPv6 for address resolution, router discovery, SLAAC prefix info, duplicate address detection and redirects.

### ICMP-based attacks

| Attack | How it works | Mitigation |
|---|---|---|
| **Ping flood** | Overwhelm target with echo requests (DoS) | Rate-limit ICMP, upstream DDoS scrubbing |
| **Smurf attack** | Echo requests to a **directed broadcast** address with the **victim's spoofed source IP**; every host replies to the victim (amplification) | `no ip directed-broadcast` (default since RFC 2644), ingress filtering BCP 38 |
| **Ping of Death** | Oversized (> 65,535 bytes) fragmented echo; reassembly overflow crashes old stacks | Patched OSes, fragment sanity checks |
| ICMP redirect attack | Forged Type 5 redirects traffic through attacker (MITM) | Ignore redirects on hosts, `no ip redirects` |
| ICMP tunneling | Data hidden in echo payloads to bypass firewalls (exfiltration, C2) | Inspect payload size/entropy, block unneeded ICMP |
| Reconnaissance | Ping sweeps, traceroute to map network | Filter inbound echo at perimeter |
| BlackNurse | Flood of Type 3 Code 3 overloads some firewalls | Rate limit, vendor patches |

Do **not** block all ICMP: Type 3 Code 4 (and ICMPv6 Type 2) is needed for Path MTU Discovery, and ICMPv6 NDP is mandatory.

## Real-world example

`ping google.com` checks reachability and latency; `tracert google.com` shows the path from your home router through ISP routers to Google's edge. A VPN user whose large HTTPS pages hang while small pages load is often a PMTUD black hole: a firewall dropped ICMP "Fragmentation needed" messages, so the sender never learns to send smaller packets.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Essential error reporting for IP | No authentication — easy to spoof |
| Simple diagnostic tools (ping, traceroute) | Abused for DoS, reconnaissance, tunneling |
| Enables Path MTU Discovery | Often blocked, making diagnostics unreliable |
| Lightweight, built into every IP stack | Error messages can be rate-limited/dropped silently |

## Key points to remember

- ICMP is Layer 3, IP protocol 1 (ICMPv6 = Next Header 58); RFC 792 / RFC 4443.
- Header: Type (8), Code (8), Checksum (16), rest-of-header (32) = 8 bytes.
- Echo Request = 8, Echo Reply = 0, Dest Unreachable = 3, Redirect = 5, Time Exceeded = 11, Parameter Problem = 12.
- Type 3 Code 3 = port unreachable; Code 4 = fragmentation needed (PMTUD).
- Traceroute uses increasing TTL and Type 11 replies; Windows uses ICMP echo, Linux uses UDP 33434+.
- No ICMP errors about ICMP errors, broadcasts or non-first fragments.
- ICMPv6 NDP (133–137) replaces ARP and router discovery; never block it blindly.
- Attacks: ping flood, smurf (spoofed broadcast amplification), ping of death (> 65,535 bytes).
- References: [RFC 792](https://www.rfc-editor.org/rfc/rfc792), [RFC 4443](https://www.rfc-editor.org/rfc/rfc4443), [Wikipedia – ICMP](https://en.wikipedia.org/wiki/Internet_Control_Message_Protocol).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
