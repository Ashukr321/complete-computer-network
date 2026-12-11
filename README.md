# Complete Computer Networks — Interview Prep

<p align="center">
  <img src="assets/banner.svg" alt="Computer Networks Interview Prep — OSI layers 1 to 7, notes, diagrams and interview Q&amp;A" width="100%" />
</p>

Built from the PDFs in [`resources/`](resources/) plus the core syllabus (layering, switching, MAC/Ethernet, routing, IPv4, TCP, sockets, DNS, HTTP).
Layer folders follow the **OSI model order** (Physical → Application).

Every topic folder contains:

| File | What's inside |
|------|---------------|
| `notes.md` | Definition, how it works, types, comparisons, worked examples, cheat-sheet |
| `diagram.md` | Mermaid diagrams (render on GitHub / VS Code) + ASCII layouts |
| `interview-qa.md` | Interview questions & answers — Basic, Intermediate, Advanced |

### Read it as a website

The [`website/`](website/) folder turns these notes into a searchable docs site (Next.js): sidebar by layer, `Ctrl/⌘ K` search, rendered Mermaid diagrams, dark/light theme, and offline support (PWA).

```bash
cd website
npm install
npm run dev        # http://localhost:3000
```

Deploy: Vercel with **Root Directory = `website`**, or Docker from the repo root: `cd website && docker compose up --build`.

---

## 01. Network Fundamentals

1. [Definition of Computer Network](01-network-fundamentals/01-definition-of-computer-network/notes.md) · [diagram](01-network-fundamentals/01-definition-of-computer-network/diagram.md) · [Q&A](01-network-fundamentals/01-definition-of-computer-network/interview-qa.md)
2. [Types of Computer Network](01-network-fundamentals/02-types-of-computer-network/notes.md) · [diagram](01-network-fundamentals/02-types-of-computer-network/diagram.md) · [Q&A](01-network-fundamentals/02-types-of-computer-network/interview-qa.md)
3. [Network Topology](01-network-fundamentals/03-network-topology/notes.md) · [diagram](01-network-fundamentals/03-network-topology/diagram.md) · [Q&A](01-network-fundamentals/03-network-topology/interview-qa.md)
4. [Client-Server Architecture](01-network-fundamentals/04-client-server-architecture/notes.md) · [diagram](01-network-fundamentals/04-client-server-architecture/diagram.md) · [Q&A](01-network-fundamentals/04-client-server-architecture/interview-qa.md)
5. [Peer-to-Peer (P2P) Architecture](01-network-fundamentals/05-p2p-architecture/notes.md) · [diagram](01-network-fundamentals/05-p2p-architecture/diagram.md) · [Q&A](01-network-fundamentals/05-p2p-architecture/interview-qa.md)
6. [Ad Hoc Network](01-network-fundamentals/06-ad-hoc-network/notes.md) · [diagram](01-network-fundamentals/06-ad-hoc-network/diagram.md) · [Q&A](01-network-fundamentals/06-ad-hoc-network/interview-qa.md)
7. [Server Farm](01-network-fundamentals/07-server-farm/notes.md) · [diagram](01-network-fundamentals/07-server-farm/diagram.md) · [Q&A](01-network-fundamentals/07-server-farm/interview-qa.md)
8. [Data Propagation and Its Types](01-network-fundamentals/08-data-propagation-and-types/notes.md) · [diagram](01-network-fundamentals/08-data-propagation-and-types/diagram.md) · [Q&A](01-network-fundamentals/08-data-propagation-and-types/interview-qa.md)
9. [Bandwidth vs Throughput](01-network-fundamentals/09-bandwidth-vs-throughput/notes.md) · [diagram](01-network-fundamentals/09-bandwidth-vs-throughput/diagram.md) · [Q&A](01-network-fundamentals/09-bandwidth-vs-throughput/interview-qa.md)
10. [Jitter](01-network-fundamentals/10-jitter/notes.md) · [diagram](01-network-fundamentals/10-jitter/diagram.md) · [Q&A](01-network-fundamentals/10-jitter/interview-qa.md)
11. [QoS (Quality of Service)](01-network-fundamentals/11-qos/notes.md) · [diagram](01-network-fundamentals/11-qos/diagram.md) · [Q&A](01-network-fundamentals/11-qos/interview-qa.md)
12. [Network Performance Metrics](01-network-fundamentals/12-network-performance-metrics/notes.md) · [diagram](01-network-fundamentals/12-network-performance-metrics/diagram.md) · [Q&A](01-network-fundamentals/12-network-performance-metrics/interview-qa.md)

---

## 02. Reference Models (OSI & TCP/IP)

1. [Principles of Layering](02-reference-models/01-principles-of-layering/notes.md) · [diagram](02-reference-models/01-principles-of-layering/diagram.md) · [Q&A](02-reference-models/01-principles-of-layering/interview-qa.md)
2. [OSI Model](02-reference-models/02-osi-model/notes.md) · [diagram](02-reference-models/02-osi-model/diagram.md) · [Q&A](02-reference-models/02-osi-model/interview-qa.md)
3. [TCP/IP Model](02-reference-models/03-tcp-ip-model/notes.md) · [diagram](02-reference-models/03-tcp-ip-model/diagram.md) · [Q&A](02-reference-models/03-tcp-ip-model/interview-qa.md)

---

## 03. Physical Layer (OSI Layer 1)

1. [Physical Layer Overview](03-physical-layer/01-physical-layer-overview/notes.md) · [diagram](03-physical-layer/01-physical-layer-overview/diagram.md) · [Q&A](03-physical-layer/01-physical-layer-overview/interview-qa.md)
2. [Transmission Media](03-physical-layer/02-transmission-media/notes.md) · [diagram](03-physical-layer/02-transmission-media/diagram.md) · [Q&A](03-physical-layer/02-transmission-media/interview-qa.md)
3. [Line Coding and Modulation](03-physical-layer/03-line-coding-and-modulation/notes.md) · [diagram](03-physical-layer/03-line-coding-and-modulation/diagram.md) · [Q&A](03-physical-layer/03-line-coding-and-modulation/interview-qa.md)
4. [Multiplexing](03-physical-layer/04-multiplexing/notes.md) · [diagram](03-physical-layer/04-multiplexing/diagram.md) · [Q&A](03-physical-layer/04-multiplexing/interview-qa.md)

---

## 04. Data Link Layer (OSI Layer 2)

1. [MAC Address](04-data-link-layer/01-mac-address/notes.md) · [diagram](04-data-link-layer/01-mac-address/diagram.md) · [Q&A](04-data-link-layer/01-mac-address/interview-qa.md)
2. [NIC (Network Interface Card)](04-data-link-layer/02-nic/notes.md) · [diagram](04-data-link-layer/02-nic/diagram.md) · [Q&A](04-data-link-layer/02-nic/interview-qa.md)
3. [Switch vs Bridge](04-data-link-layer/03-switch-vs-bridge/notes.md) · [diagram](04-data-link-layer/03-switch-vs-bridge/diagram.md) · [Q&A](04-data-link-layer/03-switch-vs-bridge/interview-qa.md)
4. [Data Link Layer Protocols](04-data-link-layer/04-data-link-layer-protocols/notes.md) · [diagram](04-data-link-layer/04-data-link-layer-protocols/diagram.md) · [Q&A](04-data-link-layer/04-data-link-layer-protocols/interview-qa.md)
5. [Flow Control](04-data-link-layer/05-flow-control/notes.md) · [diagram](04-data-link-layer/05-flow-control/diagram.md) · [Q&A](04-data-link-layer/05-flow-control/interview-qa.md)
6. [Error Control](04-data-link-layer/06-error-control/notes.md) · [diagram](04-data-link-layer/06-error-control/diagram.md) · [Q&A](04-data-link-layer/06-error-control/interview-qa.md)
7. [Checksum](04-data-link-layer/07-checksum/notes.md) · [diagram](04-data-link-layer/07-checksum/diagram.md) · [Q&A](04-data-link-layer/07-checksum/interview-qa.md)
8. [Piggybacking](04-data-link-layer/08-piggybacking/notes.md) · [diagram](04-data-link-layer/08-piggybacking/diagram.md) · [Q&A](04-data-link-layer/08-piggybacking/interview-qa.md)
9. [Pipelining](04-data-link-layer/09-pipelining/notes.md) · [diagram](04-data-link-layer/09-pipelining/diagram.md) · [Q&A](04-data-link-layer/09-pipelining/interview-qa.md)
10. [Medium Access Control (MAC) Protocols](04-data-link-layer/10-medium-access-control/notes.md) · [diagram](04-data-link-layer/10-medium-access-control/diagram.md) · [Q&A](04-data-link-layer/10-medium-access-control/interview-qa.md)
11. [Ethernet (IEEE 802.3)](04-data-link-layer/11-ethernet/notes.md) · [diagram](04-data-link-layer/11-ethernet/diagram.md) · [Q&A](04-data-link-layer/11-ethernet/interview-qa.md)

---

## 05. Network Layer (OSI Layer 3)

1. [Network Layer Protocols](05-network-layer/01-network-layer-protocols/notes.md) · [diagram](05-network-layer/01-network-layer-protocols/diagram.md) · [Q&A](05-network-layer/01-network-layer-protocols/interview-qa.md)
2. [IPv4 vs IPv6](05-network-layer/02-ipv4-vs-ipv6/notes.md) · [diagram](05-network-layer/02-ipv4-vs-ipv6/diagram.md) · [Q&A](05-network-layer/02-ipv4-vs-ipv6/interview-qa.md)
3. [Classes of IP Addressing](05-network-layer/03-classes-of-ip-addressing/notes.md) · [diagram](05-network-layer/03-classes-of-ip-addressing/diagram.md) · [Q&A](05-network-layer/03-classes-of-ip-addressing/interview-qa.md)
4. [Subnet Mask and Subnetting](05-network-layer/04-subnet-mask-and-subnetting/notes.md) · [diagram](05-network-layer/04-subnet-mask-and-subnetting/diagram.md) · [Q&A](05-network-layer/04-subnet-mask-and-subnetting/interview-qa.md)
5. [Private vs Public IP Address](05-network-layer/05-private-vs-public-ip/notes.md) · [diagram](05-network-layer/05-private-vs-public-ip/diagram.md) · [Q&A](05-network-layer/05-private-vs-public-ip/interview-qa.md)
6. [Loopback Address](05-network-layer/06-loopback-address/notes.md) · [diagram](05-network-layer/06-loopback-address/diagram.md) · [Q&A](05-network-layer/06-loopback-address/interview-qa.md)
7. [ARP vs RARP](05-network-layer/07-arp-vs-rarp/notes.md) · [diagram](05-network-layer/07-arp-vs-rarp/diagram.md) · [Q&A](05-network-layer/07-arp-vs-rarp/interview-qa.md)
8. [NAT vs PAT](05-network-layer/08-nat-vs-pat/notes.md) · [diagram](05-network-layer/08-nat-vs-pat/diagram.md) · [Q&A](05-network-layer/08-nat-vs-pat/interview-qa.md)
9. [ICMP (Internet Control Message Protocol)](05-network-layer/09-icmp/notes.md) · [diagram](05-network-layer/09-icmp/diagram.md) · [Q&A](05-network-layer/09-icmp/interview-qa.md)
10. [IGMP (Internet Group Management Protocol)](05-network-layer/10-igmp/notes.md) · [diagram](05-network-layer/10-igmp/diagram.md) · [Q&A](05-network-layer/10-igmp/interview-qa.md)
11. [Packet Switching](05-network-layer/11-packet-switching/notes.md) · [diagram](05-network-layer/11-packet-switching/diagram.md) · [Q&A](05-network-layer/11-packet-switching/interview-qa.md)
12. [Distance Vector Routing](05-network-layer/12-distance-vector-routing/notes.md) · [diagram](05-network-layer/12-distance-vector-routing/diagram.md) · [Q&A](05-network-layer/12-distance-vector-routing/interview-qa.md)
13. [RIP (Routing Information Protocol)](05-network-layer/13-rip/notes.md) · [diagram](05-network-layer/13-rip/diagram.md) · [Q&A](05-network-layer/13-rip/interview-qa.md)
14. [Gateways](05-network-layer/14-gateways/notes.md) · [diagram](05-network-layer/14-gateways/diagram.md) · [Q&A](05-network-layer/14-gateways/interview-qa.md)
15. [Tunneling](05-network-layer/15-tunneling/notes.md) · [diagram](05-network-layer/15-tunneling/diagram.md) · [Q&A](05-network-layer/15-tunneling/interview-qa.md)
16. [Link State Routing](05-network-layer/16-link-state-routing/notes.md) · [diagram](05-network-layer/16-link-state-routing/diagram.md) · [Q&A](05-network-layer/16-link-state-routing/interview-qa.md)
17. [IPv4 Fragmentation](05-network-layer/17-ipv4-fragmentation/notes.md) · [diagram](05-network-layer/17-ipv4-fragmentation/diagram.md) · [Q&A](05-network-layer/17-ipv4-fragmentation/interview-qa.md)
18. [CIDR Notation](05-network-layer/18-cidr-notation/notes.md) · [diagram](05-network-layer/18-cidr-notation/diagram.md) · [Q&A](05-network-layer/18-cidr-notation/interview-qa.md)

---

## 06. Transport Layer (OSI Layer 4)

1. [Transport Layer](06-transport-layer/01-transport-layer/notes.md) · [diagram](06-transport-layer/01-transport-layer/diagram.md) · [Q&A](06-transport-layer/01-transport-layer/interview-qa.md)
2. [Ports](06-transport-layer/02-ports/notes.md) · [diagram](06-transport-layer/02-ports/diagram.md) · [Q&A](06-transport-layer/02-ports/interview-qa.md)
3. [TCP vs UDP](06-transport-layer/03-tcp-vs-udp/notes.md) · [diagram](06-transport-layer/03-tcp-vs-udp/diagram.md) · [Q&A](06-transport-layer/03-tcp-vs-udp/interview-qa.md)
4. [TCP Three-Way Handshake](06-transport-layer/04-tcp-three-way-handshake/notes.md) · [diagram](06-transport-layer/04-tcp-three-way-handshake/diagram.md) · [Q&A](06-transport-layer/04-tcp-three-way-handshake/interview-qa.md)
5. [TCP Timers](06-transport-layer/05-tcp-timers/notes.md) · [diagram](06-transport-layer/05-tcp-timers/diagram.md) · [Q&A](06-transport-layer/05-tcp-timers/interview-qa.md)
6. [TCP Flow Control](06-transport-layer/06-tcp-flow-control/notes.md) · [diagram](06-transport-layer/06-tcp-flow-control/diagram.md) · [Q&A](06-transport-layer/06-tcp-flow-control/interview-qa.md)
7. [TCP Congestion Control](06-transport-layer/07-tcp-congestion-control/notes.md) · [diagram](06-transport-layer/07-tcp-congestion-control/diagram.md) · [Q&A](06-transport-layer/07-tcp-congestion-control/interview-qa.md)
8. [Socket API](06-transport-layer/08-socket-api/notes.md) · [diagram](06-transport-layer/08-socket-api/diagram.md) · [Q&A](06-transport-layer/08-socket-api/interview-qa.md)

---

## 07. Session Layer (OSI Layer 5)

1. [Session Layer Protocols](07-session-layer/01-session-layer-protocols/notes.md) · [diagram](07-session-layer/01-session-layer-protocols/diagram.md) · [Q&A](07-session-layer/01-session-layer-protocols/interview-qa.md)

---

## 08. Presentation Layer (OSI Layer 6)

1. [Presentation Layer Protocols](08-presentation-layer/01-presentation-layer-protocols/notes.md) · [diagram](08-presentation-layer/01-presentation-layer-protocols/diagram.md) · [Q&A](08-presentation-layer/01-presentation-layer-protocols/interview-qa.md)

---

## 09. Application Layer (OSI Layer 7)

1. [Application Layer Protocols](09-application-layer/01-application-layer-protocols/notes.md) · [diagram](09-application-layer/01-application-layer-protocols/diagram.md) · [Q&A](09-application-layer/01-application-layer-protocols/interview-qa.md)
2. [HTTP vs HTTPS](09-application-layer/02-http-vs-https/notes.md) · [diagram](09-application-layer/02-http-vs-https/diagram.md) · [Q&A](09-application-layer/02-http-vs-https/interview-qa.md)
3. [HTTP Methods and Status Codes](09-application-layer/03-http-methods-and-status-codes/notes.md) · [diagram](09-application-layer/03-http-methods-and-status-codes/diagram.md) · [Q&A](09-application-layer/03-http-methods-and-status-codes/interview-qa.md)
4. [HTTP Request and Response Headers](09-application-layer/04-http-request-and-response-headers/notes.md) · [diagram](09-application-layer/04-http-request-and-response-headers/diagram.md) · [Q&A](09-application-layer/04-http-request-and-response-headers/interview-qa.md)
5. [HTTP Keep-Alive](09-application-layer/05-http-keep-alive/notes.md) · [diagram](09-application-layer/05-http-keep-alive/diagram.md) · [Q&A](09-application-layer/05-http-keep-alive/interview-qa.md)
6. [HTTP Cookies](09-application-layer/06-cookies/notes.md) · [diagram](09-application-layer/06-cookies/diagram.md) · [Q&A](09-application-layer/06-cookies/interview-qa.md)
7. [Third-Party Cookies](09-application-layer/07-third-party-cookies/notes.md) · [diagram](09-application-layer/07-third-party-cookies/diagram.md) · [Q&A](09-application-layer/07-third-party-cookies/interview-qa.md)
8. [DNS (Domain Name System)](09-application-layer/08-dns/notes.md) · [diagram](09-application-layer/08-dns/diagram.md) · [Q&A](09-application-layer/08-dns/interview-qa.md)
9. [DNS Server and How DNS Works](09-application-layer/09-dns-server-how-dns-works/notes.md) · [diagram](09-application-layer/09-dns-server-how-dns-works/diagram.md) · [Q&A](09-application-layer/09-dns-server-how-dns-works/interview-qa.md)
10. [ICANN and Root Servers](09-application-layer/10-icann-and-root-servers/notes.md) · [diagram](09-application-layer/10-icann-and-root-servers/diagram.md) · [Q&A](09-application-layer/10-icann-and-root-servers/interview-qa.md)
11. [DHCP (Dynamic Host Configuration Protocol)](09-application-layer/11-dhcp/notes.md) · [diagram](09-application-layer/11-dhcp/diagram.md) · [Q&A](09-application-layer/11-dhcp/interview-qa.md)
12. [FTP (File Transfer Protocol)](09-application-layer/12-ftp/notes.md) · [diagram](09-application-layer/12-ftp/diagram.md) · [Q&A](09-application-layer/12-ftp/interview-qa.md)
13. [How Email Works](09-application-layer/13-how-email-works/notes.md) · [diagram](09-application-layer/13-how-email-works/diagram.md) · [Q&A](09-application-layer/13-how-email-works/interview-qa.md)
14. [SMTP (Simple Mail Transfer Protocol)](09-application-layer/14-smtp/notes.md) · [diagram](09-application-layer/14-smtp/diagram.md) · [Q&A](09-application-layer/14-smtp/interview-qa.md)
15. [IMAP vs POP3](09-application-layer/15-imap-vs-pop3/notes.md) · [diagram](09-application-layer/15-imap-vs-pop3/diagram.md) · [Q&A](09-application-layer/15-imap-vs-pop3/interview-qa.md)

---

## 10. Network Security

1. [Encryption](10-network-security/01-encryption/notes.md) · [diagram](10-network-security/01-encryption/diagram.md) · [Q&A](10-network-security/01-encryption/interview-qa.md)
2. [SSL vs TLS](10-network-security/02-ssl-vs-tls/notes.md) · [diagram](10-network-security/02-ssl-vs-tls/diagram.md) · [Q&A](10-network-security/02-ssl-vs-tls/interview-qa.md)
3. [SSL/TLS Certificate](10-network-security/03-ssl-certificate/notes.md) · [diagram](10-network-security/03-ssl-certificate/diagram.md) · [Q&A](10-network-security/03-ssl-certificate/interview-qa.md)
4. [VPN (Virtual Private Network)](10-network-security/04-vpn/notes.md) · [diagram](10-network-security/04-vpn/diagram.md) · [Q&A](10-network-security/04-vpn/interview-qa.md)
5. [Firewall](10-network-security/05-firewall/notes.md) · [diagram](10-network-security/05-firewall/diagram.md) · [Q&A](10-network-security/05-firewall/interview-qa.md)
6. [WAF (Web Application Firewall)](10-network-security/06-waf/notes.md) · [diagram](10-network-security/06-waf/diagram.md) · [Q&A](10-network-security/06-waf/interview-qa.md)
7. [Proxy Server](10-network-security/07-proxy-server/notes.md) · [diagram](10-network-security/07-proxy-server/diagram.md) · [Q&A](10-network-security/07-proxy-server/interview-qa.md)
8. [Network Attacks: Active vs Passive](10-network-security/08-network-attacks-active-vs-passive/notes.md) · [diagram](10-network-security/08-network-attacks-active-vs-passive/diagram.md) · [Q&A](10-network-security/08-network-attacks-active-vs-passive/interview-qa.md)
9. [WEP vs WPA (WPA2, WPA3)](10-network-security/09-wep-vs-wpa/notes.md) · [diagram](10-network-security/09-wep-vs-wpa/diagram.md) · [Q&A](10-network-security/09-wep-vs-wpa/interview-qa.md)
10. [CSRF (Cross-Site Request Forgery)](10-network-security/10-csrf/notes.md) · [diagram](10-network-security/10-csrf/diagram.md) · [Q&A](10-network-security/10-csrf/interview-qa.md)
11. [RBAC (Role-Based Access Control)](10-network-security/11-rbac/notes.md) · [diagram](10-network-security/11-rbac/diagram.md) · [Q&A](10-network-security/11-rbac/interview-qa.md)

---

## 11. Modern Networking & Web Infrastructure

1. [CDN (Content Delivery Network)](11-modern-networking/01-cdn/notes.md) · [diagram](11-modern-networking/01-cdn/diagram.md) · [Q&A](11-modern-networking/01-cdn/interview-qa.md)
2. [Webhooks](11-modern-networking/02-webhooks/notes.md) · [diagram](11-modern-networking/02-webhooks/diagram.md) · [Q&A](11-modern-networking/02-webhooks/interview-qa.md)
3. [SDN (Software-Defined Networking)](11-modern-networking/03-sdn/notes.md) · [diagram](11-modern-networking/03-sdn/diagram.md) · [Q&A](11-modern-networking/03-sdn/interview-qa.md)
