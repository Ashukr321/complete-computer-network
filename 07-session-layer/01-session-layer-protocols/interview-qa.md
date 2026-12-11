# Session Layer Protocols — Interview Questions & Answers

## Basic

### Q1. What does the session layer do?
Layer 5 of OSI establishes, manages, synchronizes and terminates sessions (dialogues) between applications. It provides dialog control, synchronization checkpoints and orderly session release.

### Q2. What is dialog control?
Deciding which side may transmit and when. Modes: simplex (one way), half-duplex (both ways, one at a time - managed using a token), full-duplex (both ways simultaneously).

### Q3. What is synchronization / checkpointing in the session layer?
Inserting sync points into a data stream. If a failure occurs, the session resumes from the last acknowledged checkpoint rather than restarting the whole transfer. Major sync points require confirmation; minor ones may not.

### Q4. Name some session layer protocols.
NetBIOS, RPC, PPTP, SOCKS, SIP (often listed), ADSP, ZIP, ASP (AppleTalk), L2TP, RTCP, H.245, OSI session protocol (X.225), and the session setup part of SMB.

### Q5. Does TCP/IP have a session layer?
No. TCP/IP merges session and presentation into the application layer. Session-like functions are provided by TCP (connection setup/teardown), TLS (session resumption) and applications (cookies, tokens, logins).

## Intermediate

### Q6. Difference between session layer and transport layer?
Transport (L4) provides end-to-end delivery of segments for one connection - reliability, flow and congestion control, ports. Session (L5) manages the logical dialogue between applications - who talks when, checkpoints, and can span or survive multiple transport connections.

### Q7. What is NetBIOS and which ports does it use?
NetBIOS is an API/service for LAN applications offering name service, datagram service and session service. Over TCP/IP (NBT, RFC 1001/1002) it uses UDP 137 (name service), UDP 138 (datagram) and TCP 139 (session). Modern SMB uses TCP 445 directly without NetBIOS.

### Q8. What is RPC and why is it considered a session protocol?
Remote Procedure Call lets a program execute a procedure on another machine as if it were a local call. The RPC runtime binds client and server, tracks call/response pairs, and manages the dialogue - session-like duties. Sun RPC uses rpcbind on port 111 (for NFS); Microsoft RPC uses the endpoint mapper on TCP 135.

### Q9. What is SOCKS?
A proxy protocol (SOCKS5, RFC 1928) on TCP 1080. The client asks the SOCKS server to open a connection to a destination on its behalf, optionally with authentication, then relays data. It supports TCP and UDP and is application-agnostic - it sets up and manages the proxied session.

### Q10. Why is SIP sometimes called a session layer protocol even though it is an application protocol?
SIP's job is to **initiate, modify and terminate** multimedia sessions (INVITE, re-INVITE, BYE) - exactly session-layer duties. Formally it is an application-layer protocol in TCP/IP (RFC 3261, ports 5060/5061), but textbooks list it under L5 because of its role.

## Advanced

### Q11. HTTP is stateless. How do web applications implement sessions, and which OSI layer concept does this map to?
Using session-layer ideas at the application level: the server issues a session ID in a cookie (`Set-Cookie: sid=...; HttpOnly; Secure`) or a token (JWT) that the client sends on every request. The server maps it to session state (login, cart). Session establishment = login, maintenance = token refresh / idle timeout, termination = logout / expiry.

### Q12. A 10 GB file transfer fails at 9 GB each time due to an unstable link. How would session-layer concepts help?
Use **checkpointing/resume**: HTTP `Range` requests, FTP `REST` command, `rsync --partial`, or chunked resumable uploads (e.g. cloud multipart upload). The transfer restarts from the last confirmed offset instead of from zero. Additionally add integrity checks per chunk.

### Q13. Why is exposing TCP 139/445 and 135 to the Internet dangerous?
These are NetBIOS session, SMB and MS-RPC endpoint ports. They have a history of critical vulnerabilities (e.g. EternalBlue / MS17-010 used by WannaCry over SMBv1 on 445) and leak information (shares, users). They should be blocked at the perimeter, SMBv1 disabled, and access restricted to internal networks or VPN.

### Q14. How does TLS session resumption relate to the session layer?
TLS can resume a previous session using session IDs or session tickets (TLS 1.2) or PSK (TLS 1.3), skipping full certificate exchange and key agreement. This "resume an existing session over a new transport connection" is a classic session-layer function, one reason TLS is sometimes placed at L5.

### Q15. How would you troubleshoot a Windows file share that keeps disconnecting users?
- Check the TCP connection on 445 (packet capture: RST, timeouts, retransmissions).
- Check SMB session setup and authentication (Kerberos/NTLM errors, clock skew for Kerberos).
- Look for idle session timeouts (`autodisconnect`), firewall/NAT idle timeouts that drop long-lived sessions.
- Verify SMB versions/dialects match and SMB signing settings.
- Enable SMB 3 durable/persistent handles or continuous availability for failover clusters.
