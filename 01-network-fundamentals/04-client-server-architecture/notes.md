# Client-Server Architecture

> Network Fundamentals · Topic 4

## Definition

**Client-server architecture** is a model in which **clients** (browsers, apps, devices) send **requests** to a centralized, always-on **server** that processes them and returns **responses**. The server has a fixed, well-known address (IP/DNS name and port); clients initiate communication and do not talk to each other directly. It is the dominant model for the web, email, databases, DNS and most cloud APIs.

## How it works

Request/response cycle (example: HTTPS web request):

1. **Server starts** — binds to a well-known port (e.g. 443) and listens (`socket -> bind -> listen -> accept`).
2. **Name resolution** — client resolves the server name via DNS.
3. **Connection** — client opens a transport connection (TCP 3-way handshake, then TLS) from an ephemeral port (`socket -> connect`).
4. **Request** — client sends a request in the application protocol (e.g. `GET /orders HTTP/1.1`).
5. **Processing** — server authenticates, runs business logic, queries a database or other services.
6. **Response** — server returns status + data (e.g. `200 OK` + JSON).
7. **Close or reuse** — the connection is closed or kept alive for further requests.

## Key concepts / types

### Tiers

| Tier model | Layout | Example | Notes |
|------------|--------|---------|-------|
| 1-tier | UI, logic and data on one machine | Desktop app with local file DB (MS Access) | Simple, no network |
| 2-tier | Client (UI + logic) <-> database server | Thick desktop client directly querying SQL Server | Fast for few users, poor security and scaling |
| 3-tier | Presentation <-> Application/business logic <-> Data | Browser -> app server (Java/Node) -> PostgreSQL | Separation of concerns, each tier scales independently |
| N-tier | 3-tier plus extra layers: CDN, load balancer, API gateway, cache, microservices, queues | Modern web platforms | Flexible, more complex |

### Thin vs thick clients

| Aspect | Thin client | Thick (fat) client |
|--------|-------------|--------------------|
| Processing | Mostly on server | Mostly on client |
| Install | Browser / minimal | Full application installed |
| Network dependence | High | Can work partly offline |
| Updates | Centralized, easy | Must update every client |
| Example | Web app, VDI/Citrix terminal | Desktop Outlook, games, IDEs |

### Stateless vs stateful servers

| Stateless | Stateful |
|-----------|----------|
| No client session kept between requests; each request is self-contained | Server remembers client state across requests |
| Easy horizontal scaling, any server can handle any request | Needs sticky sessions or shared session store |
| Crash recovery simple | State lost on crash unless replicated |
| HTTP (by design), REST APIs, DNS, NFSv3 | FTP (control session), SSH, TCP itself, database sessions |

Web apps add state on top of HTTP using cookies, tokens (JWT) or server-side sessions stored in Redis.

### Scaling

| Approach | What | Pros | Cons |
|----------|------|------|------|
| Vertical (scale up) | Bigger CPU/RAM/disk on one server | Simple, no app changes | Hardware limit, single point of failure, downtime to upgrade |
| Horizontal (scale out) | More servers behind a load balancer | Near-linear scaling, redundancy | Needs stateless design, data consistency issues |

Supporting techniques: **load balancers** (L4/L7; round robin, least connections), **caching** (CDN, Redis), **database replication/sharding**, **auto-scaling groups**.

### Common client-server protocols

| Service | Protocol | Port |
|---------|----------|------|
| Web | HTTP / HTTPS | 80 / 443 |
| Email send | SMTP / submission | 25 / 587 |
| Email retrieve | IMAP / IMAPS, POP3 / POP3S | 143 / 993, 110 / 995 |
| Name resolution | DNS | 53 (UDP/TCP) |
| File transfer | FTP / SFTP (SSH) | 21 / 22 |
| Databases | MySQL, PostgreSQL, SQL Server | 3306, 5432, 1433 |

## Real-world example

Online banking: the mobile app (client) calls `https://api.bank.com` -> DNS -> CDN/WAF -> load balancer -> stateless API servers -> core banking database. The bank controls security, auditing and data in its servers; millions of clients share the same backend.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Centralized control of data, security, backups | Server is a bottleneck / single point of failure without redundancy |
| Easier maintenance and updates | Server infrastructure and bandwidth cost grow with users |
| Clients can be simple and cheap | Network dependency: no server, no service |
| Clear roles, easier to audit | Vulnerable to DDoS targeting the server |
| Scales with load balancers and replicas | Scaling stateful servers is complex |

## Key points to remember

- Client initiates, server listens on a well-known port; clients use ephemeral ports.
- Socket calls: server `socket/bind/listen/accept`, client `socket/connect`.
- Tiers: 1, 2, 3, N; 3-tier = presentation, application, data.
- Thin client = logic on server; thick client = logic on client.
- Stateless servers scale horizontally easily; state goes to shared stores.
- Vertical vs horizontal scaling; load balancer distributes requests.
- Contrast with P2P: central control and easier security vs scalability and no single point of failure.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
