# Ports

> Transport Layer (OSI Layer 4) · Topic 2

## Definition

A **port** is a **16-bit number** used by the transport layer (TCP, UDP, SCTP) to identify a specific **process or service** on a host. The IP address gets a packet to the right machine; the port gets it to the right application on that machine. Port numbers range from **0 to 65535** (2^16 = 65,536 values). Assignments are maintained by **IANA** (RFC 6335).

A **socket** is the combination of **IP address + transport protocol + port**, e.g. `192.168.1.10:443/TCP`. A TCP connection is uniquely identified by the **5-tuple**: (protocol, source IP, source port, destination IP, destination port).

## Port ranges

| Range | Name | Who uses it |
|-------|------|-------------|
| **0 – 1023** | Well-known (system) ports | Standard services; binding needs admin/root on Unix |
| **1024 – 49151** | Registered (user) ports | Applications registered with IANA (MySQL 3306, RDP 3389) |
| **49152 – 65535** | Dynamic / private / ephemeral | Temporary client-side ports picked by the OS |

Note: OS defaults differ. Windows uses 49152–65535 for ephemeral ports; Linux defaults to **32768–60999** (`/proc/sys/net/ipv4/ip_local_port_range`). Port 0 is reserved; binding to 0 asks the OS to pick any free port.

## How it works (step-by-step)

1. A server process **binds** and **listens** on a known port (e.g. nginx on TCP 443).
2. A client opens a socket; the OS assigns an **ephemeral source port** (e.g. 51514).
3. Client sends a segment `src 192.168.1.10:51514 -> dst 93.184.215.14:443`.
4. **Multiplexing** (sender side): many app sockets share one IP/NIC; the transport layer stamps each segment with its source/destination port.
5. **Demultiplexing** (receiver side): the OS reads the destination port (and for TCP the full 4-tuple) to hand data to the correct socket.
   - **UDP** demux uses (dst IP, dst port) only.
   - **TCP** demux uses (src IP, src port, dst IP, dst port), so one listening port 443 can serve thousands of clients, each a separate connection.
6. The reply goes back with ports swapped: `src :443 -> dst :51514`.

## Common ports

| Port | Proto | Service | Notes |
|------|-------|---------|-------|
| 20/21 | TCP | FTP data/control | Plaintext |
| 22 | TCP | SSH, SFTP, SCP | Encrypted remote login |
| 23 | TCP | Telnet | Plaintext, avoid |
| 25 | TCP | SMTP relay | 587 submission, 465 SMTPS |
| 53 | UDP/TCP | DNS | TCP for zone transfers |
| 67/68 | UDP | DHCP server/client | |
| 69 | UDP | TFTP | |
| 80 | TCP | HTTP | HTTP/3 uses UDP 443 |
| 110 | TCP | POP3 | 995 over TLS |
| 123 | UDP | NTP | |
| 143 | TCP | IMAP | 993 over TLS |
| 161/162 | UDP | SNMP / SNMP trap | |
| 389 | TCP/UDP | LDAP | 636 LDAPS |
| 443 | TCP/UDP | HTTPS / QUIC | |
| 445 | TCP | SMB | Windows file sharing |
| 514 | UDP | Syslog | |
| 1433 | TCP | Microsoft SQL Server | |
| 1521 | TCP | Oracle DB | |
| 3306 | TCP | MySQL | |
| 3389 | TCP | RDP | |
| 5432 | TCP | PostgreSQL | |
| 6379 | TCP | Redis | |
| 8080 | TCP | HTTP alternate/proxy | |
| 27017 | TCP | MongoDB | |

## Key concepts

### TCP port vs UDP port

TCP port 53 and UDP port 53 are **separate** namespaces. A process can listen on both independently.

### Socket states (TCP)

| State | Meaning |
|-------|---------|
| LISTEN | Server waiting for connections |
| SYN_SENT / SYN_RECEIVED | Handshake in progress |
| ESTABLISHED | Active connection |
| TIME_WAIT | Closer waits 2×MSL so stray segments expire |
| CLOSE_WAIT | Remote closed, local app hasn't closed yet (often an app bug if it piles up) |

### Viewing ports

```
# Windows
netstat -ano                       # all connections, numeric, with PID
netstat -ano | findstr :443
Get-NetTCPConnection -State Listen # PowerShell
tasklist /FI "PID eq 1234"

# Linux
ss -tulpn          # t=TCP u=UDP l=listening p=process n=numeric
ss -tan state established
netstat -tulpn     # older net-tools
lsof -i :8080

# Remote check
nc -zv host 443
nmap -p 1-1024 host
Test-NetConnection host -Port 443   # PowerShell
```

### Port states seen by a scanner

| State | Meaning |
|-------|---------|
| Open | A service accepted (SYN-ACK) |
| Closed | Host replied RST, nothing listening |
| Filtered | No reply or ICMP unreachable: firewall drop |

## Real-world example

Opening three browser tabs to `google.com` creates three TCP connections: `10.0.0.5:52001`, `:52002`, `:52003` all to `142.250.x.x:443`. The server distinguishes them by the client source port. Meanwhile Spotify uses another ephemeral port, and the OS demultiplexes each incoming segment by its 4-tuple.

"Port already in use" error: another process is bound to it. Find it with `netstat -ano | findstr :8080` then kill the PID.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Many services on one IP | Open ports are attack surface; must be firewalled |
| Many simultaneous connections via ephemeral ports | Ephemeral port exhaustion on busy proxies/NAT |
| Standard numbers make discovery easy | Ports don't guarantee the protocol (anything can run on 443) |

## Key points to remember

- Port = 16-bit, **0–65535**. Identifies a process/service, IP identifies the host.
- Ranges: **0–1023 well-known**, **1024–49151 registered**, **49152–65535 dynamic/ephemeral**.
- Socket = IP + port (+ protocol). Connection = 5-tuple.
- **Multiplexing** at sender, **demultiplexing** at receiver using port numbers.
- UDP demux by destination (IP, port); TCP demux by the full 4-tuple.
- TCP and UDP port spaces are independent.
- Commands: `netstat -ano` (Windows), `ss -tulpn` (Linux), `lsof -i`, `nc -zv`, `Test-NetConnection`.
- Memorize: 20/21, 22, 23, 25, 53, 67/68, 80, 110, 143, 443, 445, 3306, 3389.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
