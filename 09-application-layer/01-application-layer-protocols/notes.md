# Application Layer Protocols

> Application Layer (OSI Layer 7) · Topic 1

## Definition

The **application layer** (OSI Layer 7; top layer of TCP/IP) provides network services directly to user applications — web browsing, email, file transfer, name resolution, remote login, network management. **Application layer protocols** define the message types (request/response), syntax, semantics, and rules for when and how processes send messages.

Note: the application (e.g., Chrome) is not the layer; the protocol it uses (HTTP) is.

## How it works

1. A **client process** opens a **socket** (IP address + port) via the OS transport layer.
2. It connects to a **server process** listening on a well-known port (e.g., 443 for HTTPS).
3. Messages are exchanged in the protocol's format (text commands like `GET /`, `HELO`, `USER`, or binary like DNS).
4. The transport layer (TCP or UDP) chosen by the protocol carries the messages: TCP for reliability, UDP for speed/small queries.
5. The server responds with status codes/data; the session ends or is kept alive.

Port ranges (IANA): **well-known 0–1023**, **registered 1024–49151**, **dynamic/ephemeral 49152–65535** (client side).

## Key concepts / types

### Protocols and ports

| Protocol | Port(s) | Transport | Purpose | RFC |
|---|---|---|---|---|
| **HTTP** | 80 | TCP (HTTP/3 uses QUIC over UDP) | Web transfer | RFC 9110 / 9112 |
| **HTTPS** | 443 | TCP (HTTP/3: UDP 443) | HTTP over TLS | RFC 9110, TLS 1.3 RFC 8446 |
| **FTP** | 21 control, 20 data (active) | TCP | File transfer | RFC 959 |
| **SFTP** | 22 | TCP | File transfer over SSH | (SSH subsystem) |
| **SMTP** | 25 (relay), 587 (submission), 465 (implicit TLS) | TCP | Sending/relaying email | RFC 5321 |
| **POP3** | 110, 995 (TLS) | TCP | Download email, usually deletes from server | RFC 1939 |
| **IMAP** | 143, 993 (TLS) | TCP | Access/sync email kept on server | RFC 9051 (IMAP4rev2) |
| **DNS** | 53 | UDP (queries), TCP (zone transfer, large replies) | Name to IP resolution | RFC 1034 / 1035 |
| **DHCP** | 67 server, 68 client | UDP | Automatic IP configuration (DORA) | RFC 2131 |
| **SSH** | 22 | TCP | Secure remote login, tunnelling | RFC 4253 |
| **Telnet** | 23 | TCP | Unencrypted remote login (insecure) | RFC 854 |
| **SNMP** | 161 (agent), 162 (traps) | UDP | Network device monitoring/management | RFC 3411-3418 (v3) |
| **NTP** | 123 | UDP | Clock synchronisation | RFC 5905 |
| **TFTP** | 69 | UDP | Simple file transfer, no auth (PXE boot, router configs) | RFC 1350 |
| LDAP | 389, 636 (TLS) | TCP | Directory access | RFC 4511 |
| RDP | 3389 | TCP/UDP | Windows remote desktop | — |

### Short descriptions

- **HTTP** — stateless request/response; methods GET, POST, PUT, DELETE, PATCH, HEAD, OPTIONS; status codes 1xx–5xx.
- **SMTP vs POP3 vs IMAP** — SMTP *pushes* mail (client→server, server→server); POP3/IMAP *pull* mail to the user agent.
- **DNS** — hierarchical, distributed database: root → TLD (.com) → authoritative. Records: A, AAAA, CNAME, MX, NS, TXT, PTR, SOA.
- **DHCP** — DORA: Discover (broadcast), Offer, Request, Acknowledge; gives IP, subnet mask, gateway, DNS, lease time.
- **SSH vs Telnet** — both remote shells; SSH encrypts and authenticates, Telnet sends passwords in clear text.
- **SNMP** — manager polls agents (GET/SET) on 161; agents send traps to manager on 162; data organised in MIBs with OIDs.
- **NTP** — hierarchical strata (stratum 0 = reference clock, 1 = directly attached server, ...).
- **TFTP** — UDP, lock-step (stop-and-wait) 512-byte blocks, no directory listing or authentication.

### POP3 vs IMAP

| Feature | POP3 | IMAP |
|---|---|---|
| Storage | Downloads to device, usually deletes from server | Mail stays on server |
| Multi-device sync | Poor | Good (folders, read flags synced) |
| Offline use | Good | Needs caching |
| Server storage | Low | High |
| Ports | 110 / 995 | 143 / 993 |

### Paradigms

| Feature | Client-server | Peer-to-peer |
|---|---|---|
| Server | Always-on host with fixed IP/name | No always-on server needed |
| Communication | Clients talk only to server | Peers talk directly |
| Scalability | Needs data centers/CDN | Self-scaling (peers add capacity) |
| Examples | HTTP, FTP, SMTP, DNS, SSH | BitTorrent, some VoIP, blockchain |

## Real-world example

Sending an email from Outlook: the client resolves `smtp.office365.com` via **DNS** (UDP 53), submits mail with **SMTP** on 587 with STARTTLS; the provider's server looks up the recipient domain's **MX** record and relays via SMTP on 25. The recipient's phone fetches it via **IMAP** on 993, with the phone's IP obtained earlier from **DHCP** and its clock synced by **NTP**.

## Key points to remember

- Well-known ports: 20/21 FTP, 22 SSH/SFTP, 23 Telnet, 25 SMTP, 53 DNS, 67/68 DHCP, 69 TFTP, 80 HTTP, 110 POP3, 123 NTP, 143 IMAP, 161/162 SNMP, 443 HTTPS, 465/587 SMTP secure/submission, 993 IMAPS, 995 POP3S.
- UDP-based: DNS (mostly), DHCP, TFTP, SNMP, NTP. TCP-based: HTTP, FTP, SMTP, POP3, IMAP, SSH, Telnet.
- DNS uses TCP for zone transfers (AXFR) and responses too large for UDP.
- SMTP = push; POP3/IMAP = pull.
- Telnet and FTP send credentials in plaintext — replace with SSH and SFTP/FTPS.
- A socket = IP + port; a connection is identified by the 5-tuple (src IP, src port, dst IP, dst port, protocol).

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
