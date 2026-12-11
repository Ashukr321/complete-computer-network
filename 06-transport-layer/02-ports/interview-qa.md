# Ports — Interview Questions & Answers

## Basic

### Q1. What is a port number?
A 16-bit transport-layer identifier (0–65535) that tells the OS which process or service on a host should receive the data. IP identifies the host, port identifies the application.

### Q2. What are the port ranges?
Well-known 0–1023 (HTTP 80, SSH 22), registered 1024–49151 (MySQL 3306, RDP 3389), dynamic/ephemeral 49152–65535 (temporary client ports).

### Q3. What is a socket?
An endpoint made of IP address + port (and protocol), e.g. `10.0.0.5:443/TCP`. A TCP connection is a pair of sockets, identified by the 5-tuple.

### Q4. Name ports for HTTP, HTTPS, SSH, DNS, SMTP, RDP.
HTTP 80, HTTPS 443, SSH 22, DNS 53, SMTP 25 (587 submission), RDP 3389.

### Q5. How do you see which ports are listening on a machine?
Windows: `netstat -ano` or `Get-NetTCPConnection -State Listen`. Linux: `ss -tulpn`, `netstat -tulpn`, or `lsof -i -P -n`.

## Intermediate

### Q6. What are multiplexing and demultiplexing?
Multiplexing: the sender's transport layer gathers data from many sockets, adds headers with source/destination ports, and passes them to IP. Demultiplexing: the receiver uses header fields (ports, IPs) to deliver each segment to the right socket.

### Q7. How can a web server serve thousands of clients on one port 443?
TCP connections are identified by the 4-tuple (src IP, src port, dst IP, dst port). Each client has a different IP or source port, so each is a unique connection, even though all share destination port 443.

### Q8. Can TCP and UDP use the same port number at the same time?
Yes. They are separate namespaces; DNS uses both TCP 53 and UDP 53, HTTP/3 uses UDP 443 while HTTPS uses TCP 443.

### Q9. What is an ephemeral port?
A short-lived port automatically assigned by the client OS for an outgoing connection. Windows uses 49152–65535; Linux defaults to 32768–60999.

### Q10. Why do ports below 1024 need admin rights on Unix?
Historically to ensure services on privileged ports are started by root, so users can trust them. Linux allows granting it via `CAP_NET_BIND_SERVICE` or lowering `net.ipv4.ip_unprivileged_port_start`.

## Advanced

### Q11. Your app fails with "Address already in use" on port 8080. What do you do?
Find the owner: `netstat -ano | findstr :8080` (Windows) or `ss -ltnp 'sport = :8080'` / `lsof -i :8080`. Stop or reconfigure that process, or change port. If the old instance just died, the socket may be in TIME_WAIT: use `SO_REUSEADDR` on the server socket.

### Q12. What is ephemeral port exhaustion and how do you fix it?
A host making many outbound connections to the same destination IP:port (proxy, load balancer, NAT) runs out of free source ports, often with many sockets in TIME_WAIT. Fixes: connection pooling/keep-alive, widen the ephemeral range, use more source IPs, `tcp_tw_reuse` on Linux.

### Q13. A scan shows a port as "filtered" rather than "closed". What's the difference?
Closed: the host replied with TCP RST, so it is reachable but nothing listens. Filtered: no reply or ICMP unreachable, so a firewall is dropping traffic. Open: SYN-ACK received.

### Q14. A service listens on 127.0.0.1:5432 and remote clients can't connect. Why?
It is bound to the loopback interface only. It must bind to `0.0.0.0` (all IPv4 interfaces) or the specific LAN IP, and the firewall must allow the port. `ss -ltn` shows the bound address.

### Q15. Many sockets in CLOSE_WAIT on a server. What does it indicate?
The remote side closed the connection (sent FIN) but the local application never called `close()`. It is usually an application bug (leaked connections) and can exhaust file descriptors. TIME_WAIT on the other hand is normal for the side that closed first.
