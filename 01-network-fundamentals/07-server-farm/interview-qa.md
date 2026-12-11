# Server Farm — Interview Questions & Answers

## Basic

### Q1. What is a server farm?
A group of networked servers in one location (usually a data centre) that work together to provide a service or computing power, with load balancers spreading requests and redundancy providing high availability.

### Q2. What are the main components of a server farm?
Servers, load balancers, switches (ToR/spine-leaf), routers and firewalls, shared storage (SAN/NAS), redundant power (UPS, generators, PDUs), cooling, and monitoring/management systems.

### Q3. Name types of server farms.
Web farms (websites), application/database clusters, render farms (CGI frames), compute/HPC clusters (simulations, ML training), mail and file server farms.

### Q4. What is a load balancer?
A device or software that distributes incoming requests across multiple servers using an algorithm, performs health checks, and often terminates TLS. It exposes one virtual IP so clients see a single service.

### Q5. What is the difference between SAN and NAS?
| SAN | NAS |
|-----|-----|
| Block-level storage | File-level storage |
| Fibre Channel, iSCSI, FCoE | NFS, SMB/CIFS over Ethernet |
| Appears as local disk to server | Appears as network share |
| Databases, VMs, high performance | Shared files, home directories |

## Intermediate

### Q6. Explain round robin, least connections and IP hash.
- **Round robin**: requests go to servers in turn; good for identical servers and short requests.
- **Least connections**: picks the server with fewest active connections; good for long or uneven sessions.
- **IP hash**: hashes the client IP to a server, giving session persistence without cookies; uneven if many clients share a NAT IP.

### Q7. Server farm vs data centre vs cloud?
A data centre is the facility (space, power, cooling, network). A server farm is a group of servers inside it dedicated to a workload. Cloud is a service model where a provider rents elastic resources from its data centres on demand (OpEx, API-driven).

### Q8. Active-active vs active-passive high availability?
Active-active: all nodes serve traffic, better utilization, failure reduces capacity. Active-passive: standby takes over on failure (VRRP/keepalived, cluster software); simpler state handling but idle hardware. Both need health checks and avoidance of split brain.

### Q9. What is a DMZ and why put web servers there?
A network segment between an external and internal firewall. Internet-facing servers live there, so if one is compromised the attacker still faces the internal firewall before reaching databases and internal systems. Only specific ports (e.g. 443 in, DB port to internal) are allowed.

### Q10. L4 vs L7 load balancing?
L4 decides on IP addresses and ports (TCP/UDP), is fast and protocol-agnostic. L7 parses application data (HTTP host, path, headers, cookies), enabling content-based routing, TLS termination, header rewriting and cookie-based stickiness, at higher CPU cost.

## Advanced

### Q11. Design a server farm for a site expecting 10x traffic spikes during sales.
Multi-AZ/region with GSLB, CDN for static content, redundant L7 LBs, stateless web/app tier in auto-scaling groups (scale on CPU/request rate, pre-warm before the sale), sessions in Redis, read replicas and caching for the DB, queue for order processing, rate limiting and WAF, load testing beforehand, and dashboards/alerts on latency and error rates.

### Q12. After adding servers, one backend still gets far more traffic. What could cause it?
IP hash with many users behind a single corporate NAT or proxy; sticky sessions pinning long-lived users; long-lived connections (WebSockets, HTTP/2) not rebalanced; weights misconfigured; DNS caching sending clients directly to one IP. Fix: least connections, cookie-based persistence, connection draining/rebalancing, correct weights.

### Q13. How do you avoid split brain in an active-passive cluster?
Use a quorum (odd number of nodes or witness/tie-breaker), redundant heartbeat links, and fencing (STONITH) to power off or isolate the node that lost quorum before the other takes over shared resources such as the VIP or storage.

### Q14. How do power and cooling redundancy relate to availability?
Tier levels (Uptime Institute) express this: N+1 means one spare component; 2N means fully duplicated paths. Dual PSUs fed from separate PDUs/UPS, generators with fuel, and redundant cooling prevent a single failure from taking the farm down. Tier III targets ~99.982% availability with concurrent maintainability; Tier IV ~99.995% with fault tolerance.

### Q15. How do you perform zero-downtime maintenance on a server farm?
Drain one server at a time (stop new connections, let existing ones finish), patch/upgrade it, verify health checks, return it to the pool, repeat (rolling update). Alternatively use blue-green deployment: bring up a new pool, switch the LB, keep the old pool for rollback. Ensure capacity is N+1 so the remaining servers handle peak load during the work.
