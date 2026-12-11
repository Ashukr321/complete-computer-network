# Gateways — Interview Questions & Answers

## Basic

### Q1. What is a gateway in networking?
A node that serves as the entry/exit point between two networks, often translating between different protocols or architectures. It can operate at any OSI layer. In TCP/IP host configuration, "gateway" means the default gateway router.

### Q2. What is a default gateway?
The router a host sends packets to when the destination IP is outside its own subnet — the next hop for the default route 0.0.0.0/0 (IPv6 ::/0). Typically assigned by DHCP option 3 or learned via IPv6 Router Advertisements.

### Q3. How do you find your default gateway?
Windows: `ipconfig` or `route print`. Linux: `ip route show default` (`default via 192.168.1.1 dev eth0`). macOS: `netstat -rn`. Cisco router: `show ip route` (gateway of last resort).

### Q4. Gateway vs router?
A router forwards IP packets between networks using the same protocol suite, at Layer 3. A gateway connects dissimilar networks and can translate protocols at higher layers. A router acting as a LAN's exit is called the default gateway, so the terms overlap in everyday use.

### Q5. Name types of gateways.
Network/default gateway, protocol gateway, cloud/storage gateway, API gateway, IoT gateway, VoIP/media gateway, email gateway, VPN gateway, payment gateway, residential gateway.

## Intermediate

### Q6. What happens if the default gateway is misconfigured?
The host can still reach devices on its own subnet (direct ARP), but all traffic to other networks fails — e.g. `ping 192.168.1.50` works, `ping 8.8.8.8` fails with "Destination host unreachable" or timeouts. A gateway outside the host's subnet is invalid because the host cannot ARP for it.

### Q7. When a packet goes to the default gateway, which addresses are used?
Layer 2 destination = the gateway's MAC (found via ARP); Layer 3 destination = the final remote IP. Source MAC/IP are the host's. The router then rewrites the Layer 2 header for the next hop (and NAT may change the source IP).

### Q8. Compare hub, switch, router and gateway.
| | Hub | Switch | Router | Gateway |
|---|---|---|---|---|
| Layer | 1 | 2 | 3 | Up to 7 |
| Uses | Bits | MAC | IP | Protocol-specific |
| Broadcast domain | Shared | Shared per VLAN | Splits | Splits |
| Translation | No | No | No | Yes |

### Q9. What is an API gateway and how is it different from a load balancer?
An API gateway is an L7 entry point for microservices that handles routing by path/version, authentication (JWT/OAuth), rate limiting, request/response transformation, aggregation, caching and analytics. A load balancer mainly distributes traffic among identical backends (L4 or L7). API gateways often sit behind or include load balancing.

### Q10. What does a VoIP gateway do?
It converts between IP telephony (SIP/H.323 signalling and RTP media) and the traditional telephone network (analog FXS/FXO, ISDN PRI, SS7), including codec transcoding (G.711, G.729) and number translation.

## Advanced

### Q11. How do you make the default gateway highly available?
Use a First Hop Redundancy Protocol: **HSRP** (Cisco), **VRRP** (RFC 5798, standard) or **GLBP** (Cisco, load-sharing). Two or more routers share a virtual IP and virtual MAC; hosts use the virtual IP as their gateway, and a standby takes over within seconds if the active router fails. In IPv6, multiple RAs with router preference provide similar redundancy.

### Q12. A Windows PC can reach local servers but not the Internet. Walk through troubleshooting.
1. `ipconfig /all`: is the gateway set and in the same subnet? APIPA 169.254.x.x means DHCP failed.
2. `ping <gateway>`; `arp -a` to see if its MAC resolves.
3. `ping 8.8.8.8` (routing/NAT) vs `ping google.com` (DNS).
4. `tracert 8.8.8.8`: where does it stop?
5. Check router NAT, upstream link, firewall, proxy settings, and multiple default routes with wrong metrics (`route print`).

### Q13. Design the gateway setup for a private subnet in AWS needing outbound Internet only.
Place a NAT Gateway in a public subnet whose route table has `0.0.0.0/0 → Internet Gateway`. In the private subnet's route table add `0.0.0.0/0 → NAT Gateway`. Instances get outbound access (updates, APIs) but cannot receive inbound connections. Deploy one NAT Gateway per AZ for resilience; use VPC endpoints (gateway endpoints for S3/DynamoDB) to avoid NAT cost.

### Q14. What problems does an IoT gateway solve?
Sensors speak low-power protocols (Zigbee, BLE, LoRaWAN, Modbus) that can't reach the cloud directly. The gateway translates them to IP protocols (MQTT/HTTPS), buffers data during outages, does edge filtering/aggregation to save bandwidth, handles device authentication and TLS, and isolates insecure legacy devices from the Internet.

### Q15. Why can a host have multiple gateways, and how does it choose?
Multi-homed hosts (Ethernet + Wi-Fi + VPN) can have several default routes. The OS picks the route with the longest prefix match first, then the lowest metric (Windows automatic metric based on link speed; Linux `metric` value). Misconfigured metrics cause traffic to leave via the wrong interface, e.g. bypassing a VPN (split-tunnel issues).
