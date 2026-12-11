# DHCP — Interview Questions & Answers

## Basic

### Q1. What is DHCP?
Dynamic Host Configuration Protocol (RFC 2131) automatically gives hosts an IP address, subnet mask, default gateway, DNS servers and lease time. It removes manual configuration and avoids duplicate addresses.

### Q2. Which ports and transport does DHCP use?
UDP. Server listens on **67**, client on **68** (same as BOOTP). DHCPv6 uses 546 (client) and 547 (server).

### Q3. Explain DORA.
Discover (client broadcast looking for servers) -> Offer (server proposes an IP and options) -> Request (client broadcast accepting one offer) -> Ack (server confirms). The client then uses the IP for the lease time.

### Q4. What is a DHCP lease?
The time for which a client may use the assigned address. Before it ends, the client must renew; otherwise the address returns to the pool.

### Q5. What is APIPA?
Automatic Private IP Addressing: when no DHCP server answers, the host picks an address in **169.254.0.0/16**. It only works on the local link, has no gateway, and signals a DHCP problem.

## Intermediate

### Q6. Why is the DHCP Request broadcast and not unicast?
Multiple servers may have sent offers. Broadcasting the Request (with the chosen server identifier) tells the chosen server to commit and the others to release their offered addresses. Also the client still has no confirmed IP.

### Q7. What are T1 and T2?
T1 = 50% of the lease: client unicasts a Request to the original server to renew. T2 = 87.5%: if renew failed, client broadcasts a Request to any server (rebinding). At 100% the lease expires and DORA starts over.

### Q8. What is a DHCP relay agent and why is it needed?
Routers don't forward broadcasts, so a client cannot reach a server in another subnet. A relay agent (e.g. `ip helper-address`) on the client's subnet forwards Discover/Request as unicast to the server and sets **giaddr** so the server picks the right scope.

### Q9. Static IP vs DHCP reservation?
Static: configured manually on the device, DHCP not involved. Reservation: DHCP always gives the same IP to a specific MAC. Reservations keep central management while keeping the address fixed (good for printers).

### Q10. What is DHCPNAK and when is it sent?
A negative acknowledgment: the server refuses the requested address, e.g. the laptop moved to a different subnet and asks for its old IP, or the lease is no longer valid. The client restarts at Discover.

## Advanced

### Q11. Users in one VLAN get 169.254.x.x addresses while other VLANs work. How do you troubleshoot?
- Check the VLAN's SVI/router has `ip helper-address` pointing to the right server.
- Check the server has a scope for that subnet (matching giaddr) and the scope isn't exhausted.
- Check DHCP snooping: the uplink to the server must be trusted; Option 82 handling.
- Check firewall/ACLs allow UDP 67/68 between relay and server; capture with Wireshark (`bootp` / `dhcp` filter).

### Q12. Explain DHCP starvation and rogue DHCP attacks and defenses.
Starvation: attacker sends many Discovers with fake MACs to exhaust the pool (DoS). Rogue server: attacker answers faster with itself as gateway/DNS (MITM). Defenses: **DHCP snooping** (only trusted ports may send server messages, rate limits), **port security** (limit MACs per port), 802.1X.

### Q13. How do you make DHCP highly available?
Use DHCP failover (Windows Server load-balance or hot-standby, ISC Kea HA) sharing lease state, or split scopes (80/20) across two servers with non-overlapping ranges. Configure both servers as relay helper targets.

### Q14. The pool is full in a busy cafe Wi-Fi. What can you change?
Shorten the lease (e.g. 1 h instead of 8 days) so leases of departed clients are reclaimed quickly, enlarge the subnet (/24 to /22), and check for starvation attempts. Trade-off: more renew traffic.

### Q15. What happens on the wire when a client is already configured and reboots?
It goes to INIT-REBOOT and broadcasts a Request for its previous IP (no Discover). If valid, the server ACKs; if the client moved subnets, the server NAKs and the client does full DORA.
