# Session Layer Protocols

> Session Layer (OSI Layer 5) · Topic 1

## Definition

The **Session Layer (Layer 5 of the OSI model)** establishes, manages, synchronizes and terminates **sessions** (dialogues) between applications on different hosts. A session is a logical, long-lived conversation that may span multiple transport connections. It controls **who talks when**, places **checkpoints** so long transfers can resume after failures, and cleanly ends the dialogue.

In the TCP/IP model there is no separate session layer - its functions are provided by the **application** (e.g. HTTP cookies and tokens, TLS session resumption) or by **TCP** (connection setup/teardown).

## Functions

| Function | Description | Example |
|---|---|---|
| Session establishment | Set up a session, authenticate, agree on parameters | NetBIOS session setup, SMB session setup, RPC binding |
| Session maintenance | Keep the session alive, handle keep-alives and re-connections | Keep-alive messages, session IDs |
| Session termination | Orderly (graceful) release vs abrupt abort | Graceful logout, close session |
| Dialog control | Decide who may transmit: **simplex**, **half-duplex** (token-based turn taking) or **full-duplex** | Token management in OSI session protocol |
| Synchronization (checkpoints) | Insert **synchronization points** in the data stream so that after a failure, transfer resumes from the last checkpoint instead of from the start | Major/minor sync points; resuming a large file transfer |
| Token management | Only the holder of a token can perform a critical operation | Data token, release token, sync tokens |
| Authentication / authorization (often attributed) | Verify identity at session start | Login to a file share |

## How it works

1. **Connection request**: application asks the session layer to open a session to a remote service (e.g. by name or port).
2. **Session establishment**: parameters are negotiated (dialog mode, checkpoint usage), identity may be authenticated, a **session ID** is assigned.
3. **Mapping to transport**: the session is carried over one (or successively several) transport connections (TCP).
4. **Data exchange with dialog control**: in half-duplex mode a **token** is passed so only one side sends at a time.
5. **Synchronization**: the sender inserts sync points (e.g. after every 100 pages); the receiver acknowledges them.
6. **Recovery**: if the transport connection breaks, the session is re-established and data resumes from the **last acknowledged checkpoint**.
7. **Termination**: orderly release (both sides agree, no data lost) or abort.

## Key concepts / types

### Protocols commonly listed at Layer 5

| Protocol | Full name | What it does | Ports / where it lives in TCP/IP |
|---|---|---|---|
| NetBIOS | Network Basic Input/Output System | Name service, datagram service and **session service** for LAN apps (Windows legacy). NetBIOS over TCP/IP (NBT, RFC 1001/1002) | UDP 137 (name), UDP 138 (datagram), TCP 139 (session) |
| RPC | Remote Procedure Call | Lets a program call a procedure on a remote host as if it were local; manages call/response sessions. Sun RPC (ONC RPC, RFC 5531) and DCE/MS-RPC | Portmapper/rpcbind TCP/UDP 111; MS-RPC endpoint mapper TCP 135 |
| PPTP | Point-to-Point Tunneling Protocol | Control connection sets up and manages VPN tunnel sessions (deprecated, insecure) | TCP 1723 (control) + GRE |
| SOCKS | SOCKet Secure (SOCKS5, RFC 1928) | Proxy protocol that sets up a session through a proxy server on behalf of the client; supports TCP and UDP and authentication | TCP 1080 |
| SIP | Session Initiation Protocol (RFC 3261) | Sets up, modifies and tears down multimedia sessions (VoIP, video calls). Technically an application-layer protocol but often listed under session because of its role | UDP/TCP 5060, TLS 5061 |
| ADSP | AppleTalk Data Stream Protocol | Reliable full-duplex byte-stream sessions in AppleTalk | AppleTalk suite (legacy) |
| ZIP | Zone Information Protocol | Maps AppleTalk network numbers to zone names | AppleTalk suite (legacy) |
| ASP | AppleTalk Session Protocol | Sessions between AppleTalk workstations and servers (used by AFP) | AppleTalk suite (legacy) |
| SMB (session aspects) | Server Message Block | SMB `SESSION_SETUP` authenticates the user and creates a session ID; `TREE_CONNECT` attaches to shares. SMB itself is mostly application layer | TCP 445 (direct), TCP 139 (over NetBIOS) |
| L2TP | Layer 2 Tunneling Protocol | Control messages manage tunnels and sessions (sometimes listed at L5) | UDP 1701 |
| RTCP | RTP Control Protocol | Session statistics and control for RTP media streams (often listed at L5) | Typically RTP port + 1 |
| H.245 | Call control | Negotiates capabilities in H.323 sessions | Dynamic |
| ISO 8327 / X.225 | OSI Session Protocol | The "pure" OSI session protocol with tokens and sync points | OSI stack |

### Dialog control modes

| Mode | Description | Example |
|---|---|---|
| Simplex | One direction only | Broadcast radio |
| Half-duplex | Both directions, one at a time (token passed) | Walkie-talkie, OSI session with data token |
| Full-duplex | Both directions simultaneously | Phone call, TCP |

### Session vs Transport layer

| Aspect | Session layer (5) | Transport layer (4) |
|---|---|---|
| Unit | Dialogue between applications | Segment / end-to-end connection between processes |
| Lifetime | Can survive / span multiple transport connections | One connection |
| Recovery | Resume from checkpoints | Retransmit lost segments |
| Concerns | Who talks, when; sync points; logical session state | Reliability, flow control, congestion control, ports |
| Example | NetBIOS session, RPC, SIP session | TCP, UDP |

### Where these functions live in TCP/IP today

| Session function | Modern TCP/IP equivalent |
|---|---|
| Session establishment / termination | TCP 3-way handshake and FIN, TLS handshake, login APIs |
| Session tracking for stateless HTTP | Cookies, session IDs, JWT tokens |
| Checkpoint / resume | HTTP `Range` requests, resumable uploads, FTP `REST` command |
| Session resumption | TLS session tickets / PSK |
| Multimedia session control | SIP, WebRTC signaling |
| Dialog control | Application protocol rules (request/response in HTTP/1.1) |

## Real-world example

**Windows file share (SMB)**: the client opens TCP 445, sends `NEGOTIATE`, then `SESSION_SETUP` (NTLM or Kerberos authentication) and receives a **Session ID**; `TREE_CONNECT` attaches to `\\server\share`. Multiple files are opened within the same session. If the TCP connection drops briefly, SMB 3 "durable/persistent handles" can **reconnect the session** without the application failing - a clear session-layer behaviour.

**VoIP call (SIP)**: INVITE -> 100 Trying -> 180 Ringing -> 200 OK -> ACK establishes the call session; media flows over RTP; BYE -> 200 OK terminates it.

**Resuming a download**: browser sends `Range: bytes=500000-` to continue from where it stopped - the checkpoint idea.

## Key points to remember

- Layer 5 = **establish, maintain, synchronize, terminate** sessions; **dialog control** (simplex/half/full duplex) and **checkpoints**.
- Checkpoints let a long transfer resume from the last sync point instead of restarting.
- Protocols: **NetBIOS (TCP 139, UDP 137/138), RPC (111, 135), PPTP (TCP 1723), SOCKS (TCP 1080), SIP (5060/5061), ADSP, ZIP, ASP, L2TP, RTCP**, SMB session setup (TCP 445).
- TCP/IP has no session layer - applications, TCP and TLS provide these functions.
- Session can outlive a single transport connection; transport is per-connection.
- Many "session layer" protocols are borderline and appear at L5 in textbooks mainly by convention - say so in interviews.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
