# Types of Computer Network — Interview Questions & Answers

## Basic

### Q1. What are the types of networks based on geographical area?
PAN (personal, ~10 m), LAN (building), CAN (campus), MAN (city), WAN (country/global). WLAN (wireless LAN) and SAN (storage area network) are commonly added.

### Q2. What is a LAN? Give an example.
A privately owned network covering a small area such as a home, office or building, with high speed and low latency. Example: office PCs connected by Ethernet switches and Wi-Fi.

### Q3. What is a WAN? Is the internet a WAN?
A network spanning a large geographical area (cities, countries) that connects many LANs/MANs, typically using telecom-provider links. Yes, the internet is the largest WAN — a network of networks.

### Q4. What is a PAN?
A network for devices around one person (within ~10 m), e.g., phone connected to smartwatch or earbuds via Bluetooth, or a phone tethering a laptop over USB.

### Q5. Difference between client-server and peer-to-peer?
In client-server, dedicated servers provide services and clients request them, giving central control and security. In P2P, each node acts as both client and server with no central authority; cheaper but harder to secure and manage.

## Intermediate

### Q6. Compare LAN, MAN and WAN.
| Feature | LAN | MAN | WAN |
|---|---|---|---|
| Coverage | Building | City | Global |
| Speed | Highest | Medium | Lowest per link |
| Delay | Low | Medium | High |
| Cost | Low | Medium | High |
| Ownership | Private | Private/public | Mostly public/providers |

### Q7. What is a SAN and how does it differ from NAS?
A SAN is a dedicated high-speed network (Fibre Channel, iSCSI) giving servers **block-level** access to storage, appearing like local disks. NAS is a file server on the LAN that gives **file-level** access via NFS/SMB.

### Q8. What is a hybrid network architecture?
It combines client-server and P2P: a central server handles discovery, authentication or indexing, while the actual data is exchanged directly between peers. Examples: early Napster, WebRTC (signalling server + direct media).

### Q9. What is a CAN?
A Campus Area Network connects multiple LANs within a limited area like a university or corporate campus, usually owned by one organisation and linked by a fiber backbone.

### Q10. Why is WAN slower and more error-prone than LAN?
Longer distances increase propagation delay, traffic passes through many routers (queuing/processing delay), links are shared with many users, and media like satellite/microwave are more susceptible to noise. Bandwidth over long distances is also expensive.

## Advanced

### Q11. Design network connectivity for a company with HQ and 3 branch offices.
- Each site: LAN with switches (VLANs for users/servers/voice) and Wi-Fi.
- Inter-site: MPLS or SD-WAN over broadband/4G with IPsec VPN tunnels; dual ISP at HQ for redundancy.
- Centralised services (AD, file servers) at HQ or cloud in client-server model; local caching at branches.
- Firewalls at each edge, central monitoring.

### Q12. When would you choose P2P over client-server?
When distributing large content to many users (BitTorrent, software updates), avoiding a single point of failure, or where a central server is costly. Avoid it when strict security, auditing, or consistent central data are needed.

### Q13. A BitTorrent-like system grows to millions of users. Why does it scale while a single server would not?
Each new peer adds both demand and upload capacity, so total capacity grows with users. In client-server, the server's bandwidth is fixed, so per-client share drops as clients increase, unless you add servers/CDN.

### Q14. A branch office's applications hosted at HQ are slow but internet browsing is fine. What do you check?
WAN link utilisation and latency (ping/traceroute to HQ), packet loss on the VPN/MPLS path, MTU/fragmentation issues on the tunnel, QoS policies, and whether traffic is hair-pinning through HQ. Consider WAN optimisation or moving the app to cloud/edge.
