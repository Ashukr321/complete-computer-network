# Socket API

> Transport Layer (OSI Layer 4) · Topic 8

Related: [Ports](../02-ports/notes.md) · [TCP vs UDP](../03-tcp-vs-udp/notes.md) · [TCP Three-Way Handshake](../04-tcp-three-way-handshake/notes.md) · [TCP Timers](../05-tcp-timers/notes.md) · [TCP Flow Control](../06-tcp-flow-control/notes.md)

## Definition

A **socket** is an endpoint of communication that an application gets from the OS kernel, identified by **(IP address, port, protocol)**. The **Berkeley sockets API** (4.2BSD, 1983), standardized in POSIX, is the programming interface applications use to open, bind, connect, send on and close those endpoints. Python's `socket` module, Java's `Socket`, Node's `net` and Windows **Winsock** are all wrappers around or clones of it.

A TCP connection is uniquely identified by the **5-tuple**:

```text
(protocol, source IP, source port, destination IP, destination port)
e.g. (TCP, 192.168.1.10, 51514, 93.184.216.34, 443)
```

That is why one server socket on port 443 can have thousands of connections: each accepted socket differs in client IP/port.

## How it works

### TCP server sequence

1. `socket(AF_INET, SOCK_STREAM, 0)` - create the endpoint, returns a file descriptor.
2. `setsockopt(SO_REUSEADDR)` - optional, allow quick restart while old connections are in TIME_WAIT.
3. `bind(addr, port)` - attach a local address and port.
4. `listen(backlog)` - mark it passive; kernel now answers SYNs (state LISTEN).
5. `accept()` - block until a completed connection is in the accept queue; returns a **new** connected socket. The listening socket keeps listening.
6. `recv()` / `send()` on the new socket.
7. `close()` - send FIN, release the descriptor.

### TCP client sequence

1. `socket()`
2. `connect(server addr, port)` - kernel picks an ephemeral port (implicit bind), sends **SYN**, blocks until SYN-ACK arrives and the ACK is sent.
3. `send()` / `recv()`
4. `close()`

### Mapping calls to the 3-way handshake

| Call | What the kernel does on the wire |
|------|----------------------------------|
| `listen()` | Nothing is sent; socket goes to LISTEN |
| `connect()` | Sends SYN (SYN_SENT); returns after SYN-ACK received and ACK sent (ESTABLISHED) |
| (kernel, server) | On SYN: send SYN-ACK, entry in **SYN queue** (SYN_RECV). On final ACK: move to **accept queue** |
| `accept()` | Does **not** send anything; just dequeues an already ESTABLISHED connection |
| `close()` / `shutdown(SHUT_WR)` | Sends FIN |

**SYN queue vs accept queue (Linux):**

| Queue | Holds | Size control | When full |
|-------|-------|--------------|-----------|
| SYN queue (incomplete) | Half-open connections in SYN_RECV | `net.ipv4.tcp_max_syn_backlog`; SYN cookies when overflowing | SYN flood; `tcp_syncookies=1` avoids storing state |
| Accept queue (complete) | ESTABLISHED, not yet `accept()`ed | `min(backlog, net.core.somaxconn)` (somaxconn 4096 since kernel 5.4, 128 before) | Final ACK dropped (or RST if `tcp_abort_on_overflow=1`); client thinks it is connected, sees delays |

The handshake completes in the kernel even if the application never calls `accept()`. A slow `accept()` loop shows up as `ListenOverflows` in `netstat -s` or as Recv-Q greater than 0 on the listening socket in `ss -lnt`.

### UDP sequence

No connection, no listen/accept. Each `recvfrom()` returns one whole datagram and the sender's address.

```text
Server: socket(SOCK_DGRAM) -> bind -> recvfrom -> sendto -> ... -> close
Client: socket(SOCK_DGRAM) -> sendto -> recvfrom -> close
```

Calling `connect()` on a UDP socket only sets a default peer (you can then use `send`/`recv`) and lets ICMP port-unreachable errors be reported as `ECONNREFUSED`.

## Key concepts / types

### Address families and socket types

| Family | Address | Example |
|--------|---------|---------|
| `AF_INET` | IPv4 + port (`sockaddr_in`) | `("127.0.0.1", 8080)` |
| `AF_INET6` | IPv6 + port + flow/scope (`sockaddr_in6`) | `("::1", 8080, 0, 0)` |
| `AF_UNIX` | Filesystem path, same host only | `/var/run/docker.sock` |

| Type | Semantics | Usual protocol |
|------|-----------|----------------|
| `SOCK_STREAM` | Reliable, ordered byte stream, no message boundaries | TCP |
| `SOCK_DGRAM` | Unreliable datagrams, boundaries preserved | UDP |
| `SOCK_RAW` | Raw IP packets, build headers yourself, needs root/`CAP_NET_RAW` | ICMP (ping), custom |
| `SOCK_SEQPACKET` | Reliable, ordered, boundaries preserved | SCTP, `AF_UNIX` |

`SOCK_STREAM` has **no message boundaries**: two `send("ab")`, `send("cd")` may arrive as one `recv` of `"abcd"` or as `"a"`, `"bcd"`. Applications must frame messages (length prefix, delimiter).

### Byte order

Network byte order is **big-endian**. Convert multi-byte fields with `htons`/`htonl` (host to network) and `ntohs`/`ntohl`.

```text
port 5000 = 0x1388
network order (on the wire): 13 88
little-endian x86 memory:    88 13   -> must call htons(5000)
```

Forgetting `htons` on x86 binds to port `0x8813` = 34835 instead of 5000.

### getaddrinfo

Modern, protocol-independent name resolution (replaces `gethostbyname`). Returns a linked list of addresses (IPv6 and IPv4); try each until `connect` succeeds.

```c
struct addrinfo hints = {0}, *res, *p;
hints.ai_family = AF_UNSPEC;          /* IPv4 or IPv6 */
hints.ai_socktype = SOCK_STREAM;
int rc = getaddrinfo("example.com", "80", &hints, &res);
if (rc != 0) { fprintf(stderr, "%s\n", gai_strerror(rc)); exit(1); }
int fd = -1;
for (p = res; p; p = p->ai_next) {
    fd = socket(p->ai_family, p->ai_socktype, p->ai_protocol);
    if (fd < 0) continue;
    if (connect(fd, p->ai_addr, p->ai_addrlen) == 0) break;
    close(fd); fd = -1;
}
freeaddrinfo(res);
```

### Minimal TCP echo server in C (Linux/macOS)

```c
/* echo_server.c   build: cc echo_server.c -o echo_server */
#include <arpa/inet.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/socket.h>
#include <unistd.h>

static int send_all(int fd, const char *buf, ssize_t len) {
    while (len > 0) {                       /* send() may write only part */
        ssize_t n = send(fd, buf, len, 0);
        if (n < 0) return -1;
        buf += n; len -= n;
    }
    return 0;
}

int main(void) {
    int srv = socket(AF_INET, SOCK_STREAM, 0);
    if (srv < 0) { perror("socket"); return 1; }

    int yes = 1;
    setsockopt(srv, SOL_SOCKET, SO_REUSEADDR, &yes, sizeof yes);

    struct sockaddr_in addr = {0};
    addr.sin_family = AF_INET;
    addr.sin_port = htons(5000);
    addr.sin_addr.s_addr = htonl(INADDR_ANY);

    if (bind(srv, (struct sockaddr *)&addr, sizeof addr) < 0) { perror("bind"); return 1; }
    if (listen(srv, 128) < 0) { perror("listen"); return 1; }

    for (;;) {
        struct sockaddr_in cli;
        socklen_t len = sizeof cli;
        int c = accept(srv, (struct sockaddr *)&cli, &len);
        if (c < 0) { perror("accept"); continue; }

        char ip[INET_ADDRSTRLEN];
        inet_ntop(AF_INET, &cli.sin_addr, ip, sizeof ip);
        printf("connection from %s:%d\n", ip, ntohs(cli.sin_port));

        char buf[4096];
        ssize_t n;
        while ((n = recv(c, buf, sizeof buf, 0)) > 0)   /* 0 = peer sent FIN */
            if (send_all(c, buf, n) < 0) break;
        close(c);
    }
}
```

### Minimal TCP client in C

```c
/* echo_client.c */
#include <arpa/inet.h>
#include <stdio.h>
#include <string.h>
#include <sys/socket.h>
#include <unistd.h>

int main(void) {
    int s = socket(AF_INET, SOCK_STREAM, 0);
    if (s < 0) { perror("socket"); return 1; }

    struct sockaddr_in srv = {0};
    srv.sin_family = AF_INET;
    srv.sin_port = htons(5000);
    inet_pton(AF_INET, "127.0.0.1", &srv.sin_addr);

    if (connect(s, (struct sockaddr *)&srv, sizeof srv) < 0) { perror("connect"); return 1; }

    const char *msg = "hello\n";
    send(s, msg, strlen(msg), 0);

    char buf[4096];
    ssize_t n = recv(s, buf, sizeof buf - 1, 0);
    if (n > 0) { buf[n] = '\0'; printf("echo: %s", buf); }
    close(s);
    return 0;
}
```

### TCP echo server and client in Python

```python
# echo_server.py
import socket

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as srv:
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind(("0.0.0.0", 5000))
    srv.listen(128)
    while True:
        conn, addr = srv.accept()          # new socket per client
        with conn:
            print("connection from", addr)
            while data := conn.recv(4096): # b"" means peer closed
                conn.sendall(data)         # loops until all bytes sent
```

```python
# echo_client.py
import socket

with socket.create_connection(("127.0.0.1", 5000), timeout=5) as s:
    s.sendall(b"hello\n")
    print("echo:", s.recv(4096))
```

### UDP echo in Python

```python
# udp_server.py
import socket

with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
    s.bind(("0.0.0.0", 6000))
    while True:
        data, addr = s.recvfrom(65535)     # one datagram, plus sender address
        s.sendto(data, addr)
```

```python
# udp_client.py
import socket

with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
    s.settimeout(2)                        # UDP may lose the reply
    s.sendto(b"ping", ("127.0.0.1", 6000))
    try:
        print(s.recvfrom(65535))
    except socket.timeout:
        print("no reply")
```

### Important socket options

| Option | Level | Effect |
|--------|-------|--------|
| `SO_REUSEADDR` | `SOL_SOCKET` | Bind a port even if old connections on it are in TIME_WAIT (server restart) |
| `SO_REUSEPORT` | `SOL_SOCKET` | Linux/BSD: several sockets bind the same port; kernel load-balances connections |
| `SO_KEEPALIVE` | `SOL_SOCKET` | Enable TCP keepalive probes on idle connections |
| `SO_RCVBUF` / `SO_SNDBUF` | `SOL_SOCKET` | Receive/send buffer size; caps `rwnd` (Linux doubles the value you set) |
| `SO_LINGER` | `SOL_SOCKET` | `close()` blocks until data is sent; linger 0 means abort with RST |
| `TCP_NODELAY` | `IPPROTO_TCP` | Disable Nagle's algorithm |
| `SO_RCVTIMEO` | `SOL_SOCKET` | Timeout for blocking `recv` |

### Blocking vs non-blocking and I/O multiplexing

- **Blocking** (default): `accept`, `recv`, `connect` sleep until done. Simple, needs one thread per connection.
- **Non-blocking** (`fcntl(fd, F_SETFL, O_NONBLOCK)`, Python `setblocking(False)`): calls return `EAGAIN`/`EWOULDBLOCK` immediately; `connect` returns `EINPROGRESS`.
- **Multiplexing** lets one thread wait on many sockets:

| API | Platform | Cost per wait | Notes |
|-----|----------|---------------|-------|
| `select` | All | O(n) | `FD_SETSIZE` limit (1024 typically), fd sets rebuilt each call |
| `poll` | POSIX | O(n) | No fd limit, still scans all |
| `epoll` | Linux | O(ready) | Register once, level- or edge-triggered; used by nginx, Node (libuv) |
| `kqueue` | BSD/macOS | O(ready) | Also files, signals, timers |
| IOCP | Windows | Completion-based | Notifies when an I/O operation **completes**, not when ready |

Python's `selectors.DefaultSelector` picks the best one available; `asyncio` builds on it.

### close vs shutdown, half-close

| Call | Effect |
|------|--------|
| `close(fd)` | Drops this descriptor; when the last reference goes, sends FIN (or **RST if unread data is still in the receive buffer**) |
| `shutdown(fd, SHUT_WR)` | Sends FIN now, regardless of other references; can still **read** (half-close) |
| `shutdown(fd, SHUT_RD)` | Stop reading; nothing sent to peer |
| `shutdown(fd, SHUT_RDWR)` | Both; descriptor still needs `close()` |

Half-close pattern: client sends a request, calls `shutdown(SHUT_WR)` to signal "no more data", then reads the full response until `recv` returns 0.

### Common errors

| errno | Meaning | Typical cause |
|-------|---------|---------------|
| `EADDRINUSE` | Address already in use | Another process on the port, or TIME_WAIT without `SO_REUSEADDR` |
| `ECONNREFUSED` | Connection refused | Peer replied RST to SYN: nothing listening on that port |
| `ETIMEDOUT` | Timed out | SYN never answered (firewall drop, host down) or keepalive failed |
| `ECONNRESET` | Connection reset by peer | Peer sent RST: crashed, closed with unread data, `SO_LINGER` 0 |
| `EPIPE` | Broken pipe | Writing after the peer reset/closed; also raises `SIGPIPE` (ignore it or use `MSG_NOSIGNAL`) |
| `EAGAIN` / `EWOULDBLOCK` | Try again | Non-blocking socket with no data / full buffer |
| `EADDRNOTAVAIL` | Cannot assign address | Ephemeral ports exhausted, or binding an IP not on this host |

### Winsock differences (Windows)

| POSIX | Winsock |
|-------|---------|
| No init needed | `WSAStartup(MAKEWORD(2,2), &wsa)` before any call, `WSACleanup()` at exit |
| `int` descriptor, error is `-1` | `SOCKET` type, errors are `INVALID_SOCKET` / `SOCKET_ERROR` |
| `close(fd)` | `closesocket(s)` (`close` does not work on sockets) |
| `errno` | `WSAGetLastError()`, codes like `WSAECONNRESET` (10054), `WSAEADDRINUSE` (10048) |
| `fcntl(O_NONBLOCK)` | `ioctlsocket(s, FIONBIO, &mode)` |
| `SHUT_WR` | `SD_SEND` |
| epoll / kqueue | IOCP, `WSAPoll` |
| Link nothing | Link `Ws2_32.lib` |

`SO_REUSEADDR` on Windows lets another socket **steal** an in-use port; the safe option there is `SO_EXCLUSIVEADDRUSE`.

## Real-world example

A custom C server is restarted and `bind()` fails with `EADDRINUSE` for about a minute, because the old process was the active closer for many connections that are still in TIME_WAIT on port 5000. Setting `SO_REUSEADDR` before `bind` fixes it (Node.js, Go and most frameworks already set it on listening sockets). Under load, clients see 1 s and 3 s connect delays: `ss -lnt` shows Recv-Q equal to the backlog on the listening socket, meaning the accept queue is full and final ACKs are being dropped. Raising `listen(backlog)` and `net.core.somaxconn` and making the accept loop faster (epoll, more workers, `SO_REUSEPORT`) fixes it.

## Advantages / Disadvantages

| Advantage | Disadvantage |
|-----------|--------------|
| Same API on every OS and language | Low level: framing, partial sends, errors left to the app |
| Sockets are file descriptors (read/write/poll work) | Blocking model needs threads; scalable APIs differ per OS |
| Supports TCP, UDP, raw, Unix domain via one interface | Easy to misuse byte order, buffer sizes, `SIGPIPE` |
| Fine control via socket options | Winsock has many small incompatibilities |

## Key points to remember

- Socket = (IP, port, protocol); a connection = 5-tuple.
- Server: socket, bind, listen, accept, recv/send, close. Client: socket, connect, send/recv, close.
- `connect()` sends the SYN; `accept()` only dequeues an already completed connection.
- SYN queue = half-open (SYN_RECV); accept queue = established, sized by `min(backlog, somaxconn)`.
- `accept()` returns a new socket; the listening socket stays in LISTEN.
- TCP is a byte stream: `recv` can return partial messages, `send` can send partially; use `sendall` / loops and framing.
- `recv` returning 0 means the peer sent FIN.
- Use `htons`/`ntohs`; network byte order is big-endian.
- `getaddrinfo` for IPv4/IPv6-agnostic code.
- `SO_REUSEADDR` for restarts, `TCP_NODELAY` for latency, `SO_KEEPALIVE` for dead peers.
- epoll/kqueue are readiness-based, IOCP is completion-based.
- `shutdown(SHUT_WR)` = half-close; `close` with unread data sends RST.
- Winsock: `WSAStartup`, `closesocket`, `WSAGetLastError`.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
