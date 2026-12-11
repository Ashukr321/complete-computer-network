# HTTP Keep-Alive — Interview Questions & Answers

## Basic

### Q1. What is HTTP keep-alive?
Reusing one TCP connection for multiple HTTP request/response pairs instead of opening a new connection per request. Also called persistent connections.

### Q2. Is keep-alive enabled by default?
HTTP/1.0: no, requires `Connection: keep-alive`. HTTP/1.1: yes, persistent unless `Connection: close` is sent. HTTP/2 and HTTP/3 use a single long-lived multiplexed connection by design.

### Q3. What does `Keep-Alive: timeout=5, max=100` mean?
The server will keep the idle connection open for about 5 seconds and allow at most 100 requests on it before closing. It is an informational hint.

### Q4. What are the benefits of keep-alive?
Fewer TCP/TLS handshakes, lower latency, less CPU and fewer packets, and connections that have already grown their congestion window. Also fewer sockets in TIME_WAIT.

### Q5. How does a client know when a response ends on a persistent connection?
Through framing: `Content-Length` header or `Transfer-Encoding: chunked` (zero-length final chunk). Without these, closing the connection is the only end marker, which prevents reuse.

## Intermediate

### Q6. Difference between HTTP keep-alive and TCP keepalive?
HTTP keep-alive reuses a connection for multiple requests (application layer). TCP keepalive (`SO_KEEPALIVE`) sends periodic probes on an idle connection to detect dead peers and keep NAT/firewall state alive (Linux default 7200 s idle). They are independent.

### Q7. Why is the Connection header forbidden in HTTP/2?
HTTP/2 always uses one persistent, multiplexed connection with its own framing and stream management, so connection-specific headers (`Connection`, `Keep-Alive`, `Transfer-Encoding`, `Upgrade`) are meaningless and a message containing them is treated as malformed (RFC 9113).

### Q8. What is HTTP pipelining and why is it not used?
Sending multiple requests without waiting for responses on an HTTP/1.1 connection. Responses must return in order, so one slow response blocks the rest (head-of-line blocking), and buggy proxies broke it. Browsers disabled it; HTTP/2 multiplexing replaced it.

### Q9. What are the downsides of long keep-alive timeouts?
Idle connections consume memory, file descriptors and (for thread-per-connection servers) worker threads, which can exhaust capacity and make Slowloris-type attacks easier. Event-driven servers like nginx handle many idle connections cheaply but limits still apply.

### Q10. How do you configure keep-alive in nginx?
`keepalive_timeout 65s;` and `keepalive_requests 1000;` for clients. For upstreams: `keepalive 32;` in the upstream block, plus `proxy_http_version 1.1;` and `proxy_set_header Connection "";`.

## Advanced

### Q11. Behind an AWS ALB, users get random 502 errors. Logs show the backend closed connections. Why?
The backend's keep-alive timeout (e.g. Node.js default 5 s) is shorter than the ALB idle timeout (60 s). The ALB reuses a connection the backend just closed, producing a 502. Set backend keep-alive timeout higher than the LB's (e.g. 65 s; in Node also raise `headersTimeout`).

### Q12. A microservice making many outbound HTTP calls runs out of ephemeral ports. Fix?
Each call opens a new connection and leaves sockets in TIME_WAIT. Use a shared HTTP client with a keep-alive connection pool (e.g. `http.Agent({keepAlive:true})`, `requests.Session`, a single `HttpClient` in .NET), tune max pool size, or use HTTP/2 to multiplex.

### Q13. Calculate time saved for 20 HTTPS requests at RTT 40 ms with TLS 1.2 (2 RTT handshake).
Without keep-alive: per request TCP 1 + TLS 2 + req 1 = 4 RTT → 20 × 4 × 40 = 3200 ms. With keep-alive sequential: 3 RTT setup + 20 × 1 RTT = 23 × 40 = 920 ms. Saved about 2.3 s, ignoring transfer time.

### Q14. How does keep-alive interact with load balancing?
Long-lived connections pin a client to one backend (L4 balancing), causing imbalance after scaling out. Use L7 load balancers that balance per request, cap `max` requests per connection, or set connection lifetimes so clients reconnect periodically (common with gRPC/HTTP/2).

### Q15. Does HTTP/2 make keep-alive settings irrelevant?
No. HTTP/2 still has idle timeouts (nginx `keepalive_timeout` applies), max streams/requests per connection, and PING frames for liveness. It removes per-request connections, so tuning idle timeouts and connection limits remains important.
