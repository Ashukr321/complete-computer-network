# Server Farm

> Network Fundamentals · Topic 7

## Definition

A **server farm** (server cluster) is a **collection of networked servers housed together**, usually in a data centre, that work as a group to provide a service or computing capacity far beyond a single machine. Requests are spread across the servers by **load balancers**, and redundancy lets the service survive the failure of individual machines. Large server farms are the physical basis of web services, cloud providers and supercomputing.

## How it works

1. **Client request** reaches the farm's public **virtual IP (VIP)** via DNS.
2. **Edge security** — border routers, firewalls, DDoS protection and WAF filter traffic.
3. **Load balancer** chooses a healthy backend server using an algorithm (round robin, least connections, IP hash...).
4. **Backend server** processes the request, reading shared data from **storage (SAN/NAS)** or databases.
5. **Health checks** continuously probe servers; failed nodes are removed from rotation (**failover**).
6. **Response** returns to the client (via the LB, or directly in Direct Server Return mode).
7. **Management** — monitoring, automation and orchestration add/remove servers as load changes.

## Key concepts / types

### Components

| Component | Role |
|-----------|------|
| Servers | Rack or blade servers running the workloads (often virtualized) |
| Load balancers | Distribute traffic, health-check, terminate TLS (F5, HAProxy, NGINX, cloud ALB/NLB) |
| Network switches | Top-of-rack (ToR) and spine-leaf fabric for high east-west bandwidth |
| Routers / firewalls | Internet connectivity, segmentation, filtering |
| Storage | **SAN** (block storage over Fibre Channel/iSCSI), **NAS** (file storage over NFS/SMB) |
| Power | Redundant PSUs, UPS, PDUs, backup generators (N+1, 2N) |
| Cooling | CRAC/CRAH units, hot aisle / cold aisle containment, liquid cooling |
| Management | Monitoring, out-of-band management (IPMI/iDRAC/iLO), configuration automation |

### Types of server farms

| Type | Purpose | Example |
|------|---------|---------|
| Web farm | Many web servers behind LBs serving one website | E-commerce site, IIS Web Farm |
| Application / database cluster | Business logic, replicated DBs | Java app server cluster, SQL Always On |
| Render farm | Parallel rendering of frames | Film studios (CGI, animation) |
| Compute cluster / HPC | Parallel scientific computing | Weather simulation, ML training clusters |
| Mail / file server farm | Scaled email or file services | Exchange DAG |

### Load balancing algorithms

| Algorithm | How it works | Best for |
|-----------|--------------|----------|
| Round robin | Rotate through servers in order | Identical servers, similar requests |
| Weighted round robin | More requests to higher-capacity servers | Mixed hardware |
| Least connections | Send to server with fewest active connections | Long-lived or uneven sessions |
| Weighted least connections | Least connections scaled by capacity | Mixed hardware + uneven sessions |
| Least response time | Fastest responding server | Latency-sensitive services |
| IP hash / consistent hashing | Hash of client IP (or key) picks the server | Session persistence, caches |
| Random / power of two choices | Pick 2 random servers, use the less loaded | Very large, distributed LBs |

**Layer 4 vs Layer 7 LB**: L4 uses IP/port (fast, protocol-agnostic); L7 inspects HTTP (URL, headers, cookies) for content routing, TLS termination and sticky sessions.

### High availability and failover

- **Redundancy**: N+1 servers, dual power supplies, dual NICs (bonding), dual switches.
- **Active-active**: all nodes serve traffic; a failure just reduces capacity.
- **Active-passive**: standby node takes over (VRRP/HSRP for gateways, keepalived for LBs).
- **Health checks**: TCP connect, HTTP `/health` endpoint, interval and failure thresholds.
- **Heartbeats** between cluster nodes; **fencing/STONITH** avoids split brain.
- **Geographic redundancy**: multiple data centres / availability zones with GSLB (DNS-based).
- Availability targets: 99.9% ≈ 8.76 h downtime/year, 99.99% ≈ 52.6 min/year.

### Server farm vs data centre vs cloud

| Aspect | Server farm | Data centre | Cloud |
|--------|-------------|-------------|-------|
| What | Group of servers for a workload | Facility housing IT equipment (may contain many farms) | Service model offering on-demand resources from provider data centres |
| Ownership | Usually one organization | Owned or colocation | Provider owns, customers rent |
| Scaling | Buy and install hardware | Capacity planning of space, power | Elastic, minutes, API-driven |
| Cost model | CapEx | CapEx + OpEx | OpEx, pay-as-you-go |
| Example | 50 web servers for a retailer | Equinix facility | AWS EC2, Azure, GCP |

### Security

- **Perimeter firewalls** and **DMZ**: public-facing servers (web, reverse proxies, mail relays) sit in a DMZ between an external and internal firewall; databases and internal apps stay in the private zone.
- **Segmentation**: VLANs/VRFs, micro-segmentation, east-west firewalling.
- **IDS/IPS, WAF, DDoS scrubbing** at the edge.
- **Physical security**: badge access, CCTV, mantraps.
- Patch management, hardening, centralized logging (SIEM), least-privilege admin access via bastion hosts.

## Real-world example

An online retailer's Black Friday setup: DNS GSLB to two regions -> CDN -> firewalls and WAF -> pair of L7 load balancers (active-standby with VRRP) -> 200 web servers in an auto-scaling group using least-connections -> app tier -> clustered database on SAN storage. Health checks pull failed servers out within seconds without users noticing.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Scalability by adding servers | High capital cost (hardware, space) |
| High availability through redundancy | Large power and cooling requirements |
| Load distribution and better performance | Complex management and networking |
| Centralized management and security | Single site still vulnerable to disasters |
| Easier maintenance (take one node out at a time) | Needs skilled staff and monitoring |

## Key points to remember

- Server farm = cluster of servers acting together, behind load balancers, usually inside a data centre.
- Components: servers, LBs, switches (spine-leaf), routers/firewalls, SAN/NAS, redundant power and cooling.
- Types: web farm, render farm, compute/HPC cluster, app/DB cluster.
- LB algorithms: round robin, weighted, least connections, least response time, IP hash.
- HA: N+1, active-active vs active-passive, health checks, VRRP/keepalived, multi-site.
- DMZ for public-facing servers; internal tiers behind a second firewall.
- Data centre = facility; server farm = server group; cloud = rented, elastic service model.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
