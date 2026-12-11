# Loopback Address

> Network Layer (OSI Layer 3) · Topic 6

## Definition

A **loopback address** is a special IP address that a host uses to send traffic **to itself**. Packets sent to it never leave the machine and never reach the network interface card (NIC); the operating system's TCP/IP stack hands them straight back to the receiving side of the same host.

| Item | Value |
|------|-------|
| IPv4 loopback block | `127.0.0.0/8` (127.0.0.1 to 127.255.255.254 usable), reserved by RFC 1122 / RFC 6890 |
| Common IPv4 loopback | `127.0.0.1` |
| IPv6 loopback | `::1` (`0:0:0:0:0:0:0:1`, a single /128 address, RFC 4291) |
| Hostname | `localhost` (reserved name, RFC 6761) |
| Interface name | `lo` (Linux), `lo0` (macOS/BSD), "Loopback Pseudo-Interface 1" (Windows) |

## How it works

1. An application sends data to `127.0.0.1` (or `localhost`, resolved by the hosts file / resolver to 127.0.0.1 and/or ::1).
2. The IP layer looks up the routing table and finds the destination on the loopback route (`127.0.0.0/8 dev lo` on Linux).
3. The packet is handed to the **virtual loopback interface**, a software-only device with no hardware.
4. The loopback driver immediately queues the packet as **received input** on the same host.
5. The IP layer delivers it up to TCP/UDP and to the socket listening on that port.
6. No ARP, no Ethernet frame, no physical transmission. Routers must never forward packets with a 127/8 source or destination (they are "martian" packets).

Because it is pure software, loopback is very fast and its MTU is large (65536 bytes on Linux).

## Key concepts / types

### Uses

- **Testing the TCP/IP stack**: `ping 127.0.0.1` succeeds if the stack is installed and working, even with the cable unplugged. It does **not** test the NIC or network.
- **Local development**: run a web server and open `http://localhost:3000`.
- **Inter-process communication**: databases, caches, and sidecars listening only on localhost (e.g. Redis `bind 127.0.0.1`).
- **Security**: services bound to 127.0.0.1 are unreachable from other machines.
- **Blocking domains**: mapping ad/malware domains to `127.0.0.1` or `0.0.0.0` in the hosts file.
- **Router loopback interfaces** (different concept): on routers, a logical "Loopback0" interface with a real routable IP (e.g. `10.255.0.1/32`) is used as a stable router ID for OSPF/BGP because it never goes down.

### 0.0.0.0 vs 127.0.0.1 when binding a server

| Bind address | Who can connect | Use |
|--------------|-----------------|-----|
| `127.0.0.1` | Only processes on the same host | Local dev, admin interfaces, databases not meant to be exposed |
| `0.0.0.0` | Any interface: loopback, LAN, public IP (subject to firewall) | Production servers, Docker containers that must be reachable |
| `::1` | IPv6 loopback only | Local IPv6 |
| `::` | All IPv6 (often IPv4 too, dual-stack) | Listen on everything |
| Specific IP e.g. `192.168.1.10` | Only via that interface | Multi-homed hosts |

`0.0.0.0` as a **bind** address means "all local IPv4 addresses". As a **destination** it is not valid; as a source it means "this host, no address yet" (used in DHCP Discover). In routing, `0.0.0.0/0` is the default route.

Common bug: a server inside a Docker container listening on `127.0.0.1` cannot be reached via the published port; bind to `0.0.0.0` instead.

### Hosts file

Static name-to-IP mapping checked before DNS (by default):

- Linux/macOS: `/etc/hosts`
- Windows: `C:\Windows\System32\drivers\etc\hosts`

```text
127.0.0.1   localhost
::1         localhost
127.0.0.1   myapp.local
0.0.0.0     ads.example.com
```

### Useful commands

| Task | Command |
|------|---------|
| Test stack | `ping 127.0.0.1`, `ping ::1`, `ping localhost` |
| See loopback interface | `ip addr show lo` (Linux), `ifconfig lo0` (macOS), `ipconfig` / `Get-NetIPAddress -InterfaceAlias "Loopback*"` (Windows) |
| Which address a service listens on | `ss -tlnp` (Linux), `netstat -ano` (Windows), `lsof -iTCP -sTCP:LISTEN` (macOS) |
| Any 127.x works on Linux | `ping 127.10.20.30` |

## Real-world example

A developer runs a Node.js API on port 3000 bound to `127.0.0.1`. Opening `http://localhost:3000` in the browser works. A teammate on the same Wi-Fi trying `http://192.168.1.25:3000` gets "connection refused" because the server only listens on loopback. Restarting with `HOST=0.0.0.0` makes it reachable on the LAN (if the OS firewall allows port 3000).

## Advantages / Disadvantages

| Advantages | Disadvantages / pitfalls |
|------------|-------------------------|
| No network hardware needed, works offline | Ping success says nothing about NIC, cable or gateway |
| Very fast, no physical latency | `localhost` may resolve to `::1` first; server listening only on IPv4 fails |
| Isolates services from the network | 0.0.0.0 binding by mistake exposes services publicly |
| Simple, standard across OSes | Whole /8 (16.7 million addresses) reserved, often seen as wasteful |

## Key points to remember

- IPv4 loopback is the entire `127.0.0.0/8`; `127.0.0.1` is the conventional address.
- IPv6 loopback is only `::1/128`.
- `localhost` is a name, defined in the hosts file; it may resolve to both 127.0.0.1 and ::1.
- Loopback traffic never leaves the host; handled by the virtual `lo` interface, no ARP, no NIC.
- `ping 127.0.0.1` tests the local TCP/IP stack only.
- Bind `127.0.0.1` = local only; bind `0.0.0.0` = all interfaces.
- Routers drop packets with 127/8 addresses on the wire (martians).
- A router's "Loopback0" interface is a different concept: a virtual always-up interface with a routable IP.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
