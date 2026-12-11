# Loopback Address — Interview Questions & Answers

## Basic

### Q1. What is a loopback address?
An address a host uses to send packets to itself. Traffic is handled entirely by the OS through a virtual loopback interface and never leaves the machine. IPv4 uses 127.0.0.0/8 (usually 127.0.0.1); IPv6 uses ::1.

### Q2. What is localhost?
A reserved hostname (RFC 6761) that maps to the loopback address, normally via the hosts file (`127.0.0.1 localhost` and `::1 localhost`). It is resolved locally without a DNS query.

### Q3. What does `ping 127.0.0.1` test?
That the TCP/IP stack is installed and functioning. It does not test the NIC, cable, Wi-Fi, gateway or DNS, since the packet never reaches hardware.

### Q4. How many loopback addresses exist in IPv4 and IPv6?
IPv4 reserves the whole 127.0.0.0/8 block: about 16.7 million addresses (any 127.x.y.z works on Linux). IPv6 has exactly one: ::1/128.

### Q5. Where is the hosts file?
Linux/macOS: `/etc/hosts`. Windows: `C:\Windows\System32\drivers\etc\hosts`. It maps names to IPs statically and is checked before DNS by default.

## Intermediate

### Q6. Difference between binding a server to 127.0.0.1 and 0.0.0.0?
- `127.0.0.1`: accepts connections only from the same host.
- `0.0.0.0`: listens on all IPv4 interfaces, so LAN/public clients can connect (subject to firewall).
Bind to loopback for databases and admin UIs that must not be exposed.

### Q7. Can a packet with destination 127.0.0.1 appear on the network?
It should not. RFC 1122 says such packets must not appear outside a host, and routers treat 127/8 source or destination packets as martians and drop them. Linux also refuses them on non-loopback interfaces by default.

### Q8. Your app works at `http://127.0.0.1:8080` but `http://localhost:8080` fails. Why?
`localhost` may resolve to `::1` first, and the server is listening only on IPv4 127.0.0.1. Fix: bind to `::` (dual stack) or also `::1`, or use 127.0.0.1 explicitly.

### Q9. What is 0.0.0.0 in different contexts?
- Bind address: all local interfaces.
- Source address: "this host" before it has an IP (DHCP Discover).
- Routing: `0.0.0.0/0` is the default route.
- Hosts file: a non-routable sink to block domains.
It is never a valid destination to connect to over the network (some OSes map it to local host, but that is non-standard).

### Q10. What is a loopback interface on a router?
A logical, always-up interface (e.g. `interface Loopback0` with `10.255.0.1/32`) with a routable address. Used as router ID for OSPF/BGP, as BGP peering source and for management, because it does not go down when a physical link fails. It is unrelated to 127.0.0.1.

## Advanced

### Q11. A Dockerised web app logs "listening on 127.0.0.1:3000", port 3000 is published, but the host browser cannot connect. Fix it.
Inside the container, 127.0.0.1 is the container's own loopback; Docker's port forwarding arrives on the container's eth0 interface. Bind the app to `0.0.0.0:3000` inside the container. Keep host-side exposure limited with `-p 127.0.0.1:3000:3000` if you only want local access.

### Q12. `ping 127.0.0.1` works but you cannot reach any website. How do you troubleshoot?
The stack works, so move outward: `ipconfig`/`ip addr` (valid IP, not 169.254.x.x), ping default gateway, ping a public IP (8.8.8.8), then `nslookup example.com` for DNS, then check proxy/firewall. Isolate the layer that fails.

### Q13. Security risk: a developer exposes Redis with `bind 0.0.0.0` and no password. What happens?
Anyone who can reach the host on 6379 can read/write data and, historically, write SSH keys or cron files to gain RCE. Bind to 127.0.0.1 (or a private interface), enable `protected-mode` and authentication (ACLs), and firewall the port.

### Q14. Why is loopback traffic fast, and what is its MTU?
No hardware, serialization, ARP or physical propagation; it is a memory copy through the kernel. Linux `lo` MTU is 65536 bytes, so large segments avoid fragmentation. It is still processed by the full TCP/IP stack (checksums may be skipped), so it is useful to benchmark application overhead.

### Q15. Can you capture loopback traffic with Wireshark?
Yes, on Linux/macOS by capturing on `lo`/`lo0`. On Windows, Npcap provides an "Adapter for loopback traffic capture" interface. Normal NIC captures will not show it because it never reaches the NIC.
