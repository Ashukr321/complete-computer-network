# Client-Server Architecture — Interview Questions & Answers

## Basic

### Q1. What is client-server architecture?
A model where clients send requests to a central server, which processes them and returns responses. The server is always on with a known address; clients initiate communication and do not communicate with each other directly. Examples: web, email, DNS, databases.

### Q2. What is the difference between a client and a server?
| Client | Server |
|--------|--------|
| Initiates requests | Waits for and serves requests |
| Uses an ephemeral port | Listens on a well-known port |
| Often intermittent, dynamic IP | Always on, fixed IP/DNS name |
| Usually serves one user | Serves many clients concurrently |

### Q3. What are the advantages of client-server architecture?
Centralized data management, security and backups; easier updates; simple clients; clear roles and auditing; scalability via load balancing and replication.

### Q4. What are the disadvantages?
The server can be a bottleneck and single point of failure, infrastructure cost grows with users, service depends on network and server availability, and centralized servers are targets for DDoS.

### Q5. Give examples of client-server applications with their ports.
Web (HTTP 80, HTTPS 443), email (SMTP 25/587, IMAP 143/993, POP3 110/995), DNS (53), SSH (22), MySQL (3306), PostgreSQL (5432).

## Intermediate

### Q6. Explain 1-tier, 2-tier and 3-tier architecture.
- **1-tier**: UI, logic and data on one machine.
- **2-tier**: client holds UI and logic and talks directly to a database server.
- **3-tier**: presentation (browser), application server (business logic), data tier (DB). The middle tier protects the DB, centralizes logic and allows independent scaling. N-tier adds caches, gateways, queues, microservices.

### Q7. What is the difference between thin and thick clients?
Thin clients do little processing (web apps, VDI terminals) and depend on the server; easy to update centrally. Thick clients run most logic locally (desktop apps, games), can work offline, but must be updated on each machine.

### Q8. Stateless vs stateful servers?
A stateless server keeps no client context between requests (HTTP, REST, DNS), so any instance can serve any request and crash recovery is trivial. A stateful server keeps session data (FTP, SSH, DB connections), needing sticky sessions or replicated state to scale and survive failures.

### Q9. HTTP is stateless — how do web apps maintain login sessions?
Via cookies holding a session ID mapped to server-side state (often in Redis), or self-contained signed tokens (JWT) sent in the Authorization header. With shared stores or tokens, app servers remain stateless and can scale horizontally.

### Q10. Vertical vs horizontal scaling?
Vertical: upgrade a single server (more CPU/RAM); simple but limited and a single point of failure. Horizontal: add more servers behind a load balancer; scales further and adds redundancy but needs stateless design and handling of distributed data.

## Advanced

### Q11. How does a server handle thousands of concurrent clients?
Models: process/thread per connection (simple, heavy), thread pools, or event-driven non-blocking I/O with `epoll`/`kqueue`/IOCP (Nginx, Node.js) where one thread multiplexes many sockets. Each connection is identified by the 4-tuple, so one listening port serves all. Tune backlog, file-descriptor limits and keep-alive.

### Q12. Design a highly available client-server web application.
DNS (possibly GeoDNS) -> CDN/WAF -> redundant load balancers (active-passive with VRRP or managed) -> stateless app servers in multiple availability zones with auto-scaling -> shared cache/session store -> primary DB with synchronous standby and read replicas, backups. Health checks remove failed nodes; deploy with rolling or blue-green releases.

### Q13. Users report the app is slow only at peak hours. How do you troubleshoot?
Check metrics per tier: LB request rates and latency, app server CPU/memory/thread pool saturation, DB slow query log, connection pool exhaustion, cache hit ratio, network bandwidth. Common fixes: horizontal scale/auto-scale, add caching, optimize queries/indexes, connection pooling, rate limiting, offload static content to a CDN.

### Q14. When would you choose client-server over P2P?
When you need central control: security, consistent data, compliance/auditing, guaranteed availability and simple management (banking, e-commerce, SaaS). P2P suits large-scale content distribution or decentralization requirements where central cost or control is undesirable.

### Q15. Why does a 2-tier architecture pose security risks for internet-facing apps?
Clients connect directly to the database, so DB credentials and ports are exposed to every client, business rules are enforced only on the client (bypassable), and the DB must accept connections from untrusted networks. A 3-tier design keeps the DB in a private network reachable only from the application tier.
