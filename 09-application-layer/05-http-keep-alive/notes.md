# HTTP Keep-Alive

> Application Layer (OSI Layer 7) · Topic 5

## Definition

**HTTP keep-alive** (also called **persistent connections** or connection reuse) means sending **multiple HTTP requests and responses over a single TCP (and TLS) connection** instead of opening a new connection for every request. It avoids repeated TCP 3-way handshakes and TLS handshakes, reducing latency and resource use.

| Version | Default behaviour |
|---------|-------------------|
| HTTP/1.0 | Non-persistent: connection closed after each response. Persistence only with the non-standard `Connection: keep-alive` header from both sides |
| HTTP/1.1 (RFC 2616, now RFC 9112) | **Persistent by default**. Close with `Connection: close` |
| HTTP/2 (RFC 9113) | One long-lived connection per origin with **multiplexed** streams; the `Connection` header is **forbidden** |
| HTTP/3 (RFC 9114) | Multiplexed streams over QUIC (UDP); connection reuse built in |

## How it works

1. Client opens a TCP connection (SYN, SYN-ACK, ACK) and, for HTTPS, performs the TLS handshake.
2. Client sends request 1; server sends response 1 with a known length (`Content-Length` or `Transfer-Encoding: chunked`) so the client knows where it ends.
3. The connection **stays open**; the client sends request 2, 3, ... on the same socket.
4. The server keeps the idle connection until a **timeout** or a **maximum number of requests**, then closes it (sending `Connection: close` on the last response or just closing).
5. Either side can close any time; clients must retry idempotent requests if the server closed the connection.

Without a known message length, the only way to mark the end of a response is to close the connection, so persistence requires framing.

### Headers

```http
GET /style.css HTTP/1.1
Host: example.com
Connection: keep-alive

HTTP/1.1 200 OK
Content-Type: text/css
Content-Length: 5120
Connection: keep-alive
Keep-Alive: timeout=5, max=100
```

- `Connection: keep-alive` — request to keep the connection open (needed in HTTP/1.0, redundant in 1.1).
- `Keep-Alive: timeout=5, max=100` — hints: idle timeout 5 seconds, at most 100 more requests on this connection. Informational; not used in HTTP/2+.
- `Connection: close` — this is the last request/response on the connection.
- `Connection` and `Keep-Alive` are **hop-by-hop** headers; proxies must not forward them.

## Key concepts / types

### Pipelining vs multiplexing

| Technique | Description | Status |
|-----------|-------------|--------|
| Persistent (sequential) | Send next request after previous response | Universal in HTTP/1.1 |
| Pipelining (HTTP/1.1) | Send several requests without waiting; responses must come back in order | Head-of-line blocking; disabled in browsers |
| Multiple connections | Browsers open ~6 parallel HTTP/1.1 connections per host | Workaround |
| Multiplexing (HTTP/2) | Many concurrent streams interleaved as frames on one connection | Standard; TCP-level HOL blocking remains |
| HTTP/3 (QUIC) | Independent streams over UDP | Removes TCP HOL blocking |

### Benefits and costs

| Benefits | Costs / risks |
|----------|---------------|
| Fewer TCP and TLS handshakes (saves 1–3 RTTs per request) | Idle connections hold memory, file descriptors, worker threads |
| Lower latency for subsequent requests | Server connection limits can be exhausted (Slowloris-style attacks) |
| Less CPU (TLS handshakes are expensive) | Load balancers may stick clients to one backend |
| TCP congestion window already grown (no repeated slow start) | Stale connection errors if one side closes silently (needs retries) |
| Fewer packets, less network congestion | Mismatched timeouts between LB and backend cause 502 errors |

### Worked latency example

Page with 10 resources over HTTPS (TLS 1.3, 1 RTT), RTT = 50 ms, ignore transfer time:

- **No keep-alive**: each request = TCP handshake (1 RTT) + TLS (1 RTT) + request/response (1 RTT) = 3 RTT = 150 ms; 10 sequential requests = **1500 ms**.
- **Keep-alive, sequential**: 2 RTT setup once + 10 × 1 RTT = 12 RTT = **600 ms**.
- **HTTP/2 multiplexed**: 2 RTT setup + ~1 RTT for all requests in parallel = about **150 ms**.

### TCP keepalive vs HTTP keep-alive

| Aspect | HTTP keep-alive | TCP keepalive |
|--------|-----------------|---------------|
| Layer | Application (HTTP) | Transport (TCP socket option `SO_KEEPALIVE`) |
| Purpose | Reuse a connection for multiple requests | Detect dead peers / keep NAT and firewall mappings alive on idle connections |
| Mechanism | Not closing after response; headers and timeouts | Periodic empty probe segments (ACK with seq − 1) after idle time |
| Defaults | Server timeout e.g. 5–75 s | Linux: 7200 s idle, probes every 75 s, 9 probes |
| Who uses | Web clients/servers | Any TCP app (databases, SSH, HTTP clients) |

They are independent: an HTTP keep-alive connection may or may not have TCP keepalive enabled.

### Server configuration

**nginx**

```nginx
http {
    keepalive_timeout 65s;       # idle timeout for client connections (default 75s)
    keepalive_requests 1000;     # max requests per connection (default 1000)

    upstream backend {
        server 10.0.0.5:8080;
        keepalive 32;            # idle keep-alive connections cached to upstream
    }
    server {
        location / {
            proxy_http_version 1.1;
            proxy_set_header Connection "";   # enable upstream keep-alive
            proxy_pass http://backend;
        }
    }
}
```

**Apache**: `KeepAlive On`, `KeepAliveTimeout 5`, `MaxKeepAliveRequests 100`.

**Node.js**: `server.keepAliveTimeout = 65000` (default 5000 ms); clients use `new http.Agent({ keepAlive: true })`.

Rule of thumb behind a load balancer: **backend keep-alive timeout > load balancer idle timeout** (e.g. AWS ALB default idle 60 s → backend 65 s) to avoid the LB reusing a connection the backend just closed (intermittent 502).

## Real-world example

A REST client making 1,000 API calls with a new connection each time spends most time on handshakes and can run out of ephemeral ports (many sockets in TIME_WAIT). Enabling a keep-alive connection pool (e.g. `requests.Session()` in Python or `http.Agent({keepAlive:true})`) reuses a few connections and cuts latency dramatically.

## Key points to remember

- Persistent connections: many requests over one TCP/TLS connection.
- HTTP/1.0 closes by default; HTTP/1.1 keeps alive by default; HTTP/2 uses one multiplexed connection and forbids `Connection` header.
- `Keep-Alive: timeout=5, max=100` is a hint for idle timeout and request count.
- Requires message framing: `Content-Length` or chunked encoding.
- Saves handshakes and slow-start, costs idle resources.
- HTTP keep-alive (reuse) is not TCP keepalive (liveness probes).
- nginx: `keepalive_timeout`, `keepalive_requests`, upstream `keepalive`.
- Backend idle timeout should exceed the load balancer's.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
